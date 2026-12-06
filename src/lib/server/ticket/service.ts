import 'server-only';
// Ticket (new, Dec 2026). Listing, staking, settlement and refunds for tickets.
// A ticket is a pm-AMM bet vault (stakes set the odds, winners split the pot) whose only resolver is the
// ticket_oracle PDA, with its rule locked on chain before the first stake. See docs/TICKET-MATHS.md.
import { Keypair, PublicKey, LAMPORTS_PER_SOL, SystemProgram, Transaction, type TransactionInstruction } from '@solana/web3.js';
import { createTransferCheckedInstruction, getAccount } from '@solana/spl-token';
import bs58 from 'bs58';
import { q, one } from '../db';
import { conn, send, treasury, ChainError } from '../chain';
import { env } from '../env';
import { seatOf } from '../users';
import { pmFor, newId, cu, ataIx, ataOf, readVault, readPosition, oddsBps, payoutIfWin, type VaultView } from './pm';
import { oracleIx, rulePda, pushFeedPda, sha256Hex, decodeRule, decodePriceUpdate, USDC_MINT } from './oracle';
import { USDC_MINT as USDC_MINT_STR, MUSDC_MINT as MUSDC_MINT_STR, CIRCLE_FAUCET } from '@/lib/tokens';

export const MICRO = 1_000_000n;
export const MIN_STAKE = 1_000_000n;           // pm-AMM MIN_COMMIT_USDC
export const MAX_STAKE = 250_000_000n;         // practice cap per stake
export const HOUSE_SEED = 1_000_000n;          // 1 USDC on each side: pm-AMM's smallest stake is 1 USDC, and both sides must be staked to launch
export const PRACTICE_USDC = 5_000_000n;       // practice money per new account
export const PRACTICE_SOL = 0.01;              // network fees and position rent for the account's ticket wallet
export const LP_BPS = 5000;                    // pm-AMM default: half the pot trades, capped on chain at the favourite's share

let _att: Keypair | null = null;
const kpFrom = (s: string) => Keypair.fromSecretKey(s.trim().startsWith('[') ? Uint8Array.from(JSON.parse(s)) : bs58.decode(s.trim()));
export const attester = () => (_att ??= kpFrom(env.attesterSecret));

export type TicketRow = {
  id: string; slug: string; lane: 'price' | 'official' | 'combo'; category: string; title: string; yes_means: string; no_means: string;
  rule_text: string; rule_hash: string; source_name: string; source_url: string; note: string | null; vault_id: string | null; bet_vault: string | null;
  rule_pda: string | null; market_pda: string | null; commit_end: string; market_end: string; void_grace_secs: number; feed_id: string | null;
  price_account: string | null; strike_raw: string | null; expo: number | null; above: boolean | null; leg_a: string | null; leg_b: string | null;
  side_a: number | null; side_b: number | null; house_seed_micro: string; collateral_mint: string; hidden?: boolean; status: string; outcome: string | null; evidence_url: string | null;
  evidence_hash: string | null; observed: string | null; featured: boolean; created_at: string;
  create_sig: string | null; rule_sig: string | null; seed_sig: string | null; launch_sig: string | null; resolve_sig: string | null; settle_sig: string | null; void_sig: string | null;
};

/** Mint this ticket was opened with. Existing tickets default to pm-AMM mUSDC if the column is missing. */
export const ticketMint = (t: { collateral_mint?: string | null }) => new PublicKey(t.collateral_mint || MUSDC_MINT_STR);

const TREASURY_RESERVE = HOUSE_SEED * 2n * 2n; // keep 2 house seeds in the treasury
export const TREASURY_WARN = 10_000_000n;       // warn below 10 Circle USDC
/** Circle devnet USDC the Ticket treasury holds right now (house seeds and $5 grants come from it). */
export async function treasuryUsdc() { return getAccount(conn(), ataOf(USDC_MINT, treasury().publicKey)).then((a) => a.amount).catch(() => 0n); }
const LOW_TREASURY = `Ticket's USDC treasury is low. Get Circle devnet USDC from ${CIRCLE_FAUCET} (mint ${USDC_MINT_STR}) and try again, or wait until the treasury is topped up.`;

export async function chainNow(): Promise<number> {
  const c = conn();
  const t = await c.getBlockTime(await c.getSlot('confirmed')).catch(() => null);
  return t ?? Math.floor(Date.now() / 1000);
}

export type ListingSpec = {
  slug: string; lane: 'price' | 'official' | 'combo'; category: string; title: string; yes_means: string; no_means: string; rule_text: string;
  source_name: string; source_url: string; note?: string; commit_end: Date; market_end: Date; void_grace_secs: number; featured?: boolean;
  price?: { feedId: string; strikeRaw: bigint; expo: number; above: boolean; maxDelaySecs: number };
  combo?: { legA: string; legB: string; sideA: 1 | 2; sideB: 1 | 2 };
  createdBy?: string | null;
};

/** Creates the bet vault and locks its rule on chain in one transaction, then seeds both sides from the house. */
export async function listTicket(spec: ListingSpec): Promise<TicketRow> {
  if (spec.title.length > 64) throw new Error('That title is too long for the chain (64 bytes).');
  const now = await chainNow();
  const commitSecs = Math.floor(spec.commit_end.getTime() / 1000) - now;
  const marketSecs = Math.floor((spec.market_end.getTime() - spec.commit_end.getTime()) / 1000);
  if (commitSecs < 60 || commitSecs > 7 * 86400) throw new Error('That ticket must close between 1 minute and 7 days from now.');
  if (marketSecs < 330) throw new Error('That ticket must resolve at least 5.5 minutes after it closes.');
  if ((await treasuryUsdc()) < HOUSE_SEED * 2n) throw new Error(LOW_TREASURY);
  const ruleHash = sha256Hex(spec.rule_text);
  const t = treasury();
  const pm = pmFor(t, USDC_MINT);
  const vaultId = newId();
  const betVault = pm.betVaultPda(vaultId);
  let legA: PublicKey | null = null, legB: PublicKey | null = null, legRows: TicketRow[] = [];
  if (spec.lane === 'combo') {
    if (!spec.combo) throw new Error('combo spec missing');
    legRows = await q<TicketRow>('select * from tickets where id = any($1::uuid[])', [[spec.combo.legA, spec.combo.legB]]);
    const a = legRows.find((r) => r.id === spec.combo!.legA), b = legRows.find((r) => r.id === spec.combo!.legB);
    if (!a?.bet_vault || !b?.bet_vault) throw new Error('Pick two live tickets.');
    legA = new PublicKey(a.bet_vault); legB = new PublicKey(b.bet_vault);
  }
  const row = await one<TicketRow>(
    `insert into tickets (slug, lane, category, title, yes_means, no_means, rule_text, rule_hash, source_name, source_url, note, vault_id, bet_vault, rule_pda,
       commit_end, market_end, void_grace_secs, feed_id, price_account, strike_raw, expo, above, leg_a, leg_b, side_a, side_b, featured, created_by, collateral_mint)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29) returning *`,
    [spec.slug, spec.lane, spec.category, spec.title, spec.yes_means, spec.no_means, spec.rule_text, ruleHash, spec.source_name, spec.source_url, spec.note ?? null,
      vaultId, betVault.toBase58(), rulePda(betVault).toBase58(), spec.commit_end.toISOString(), spec.market_end.toISOString(), spec.void_grace_secs,
      spec.price?.feedId ?? null, spec.price ? pushFeedPda(spec.price.feedId).toBase58() : null, spec.price ? spec.price.strikeRaw.toString() : null,
      spec.price?.expo ?? null, spec.price?.above ?? null, spec.combo?.legA ?? null, spec.combo?.legB ?? null, spec.combo?.sideA ?? null, spec.combo?.sideB ?? null,
      !!spec.featured, spec.createdBy ?? null, USDC_MINT.toBase58()]);
  try {
    const now2 = await chainNow();
    const init = await pm.ix.initializeBetVault({
      authority: t.publicKey, vaultId, name: spec.title, commitDurationSecs: Math.floor(spec.commit_end.getTime() / 1000) - now2,
      marketDurationSecs: marketSecs, minTotal: Number(HOUSE_SEED * 2n), lpBps: LP_BPS, resolver: (await import('./oracle')).resolverPda(),
      allowlist: [], voidGraceSecs: spec.void_grace_secs, collateralMint: USDC_MINT,
    });
    let rule: TransactionInstruction;
    if (spec.lane === 'price') rule = oracleIx.createPriceRule({ admin: t.publicKey, betVault, ruleHashHex: ruleHash, priceAccount: pushFeedPda(spec.price!.feedId), feedIdHex: spec.price!.feedId, strikeRaw: spec.price!.strikeRaw, expo: spec.price!.expo, above: spec.price!.above, maxDelaySecs: spec.price!.maxDelaySecs });
    else if (spec.lane === 'official') rule = oracleIx.createOfficialRule({ admin: t.publicKey, betVault, ruleHashHex: ruleHash });
    else rule = oracleIx.createComboRule({ admin: t.publicKey, betVault, legA: legA!, legB: legB!, ruleHashHex: ruleHash, sideA: spec.combo!.sideA, sideB: spec.combo!.sideB });
    const createSig = await send([cu(300_000), init, rule], [t]);
    await q('update tickets set create_sig = $2, rule_sig = $2, status = $3, updated_at = now() where id = $1', [row!.id, createSig, 'open']);
    const seedSig = await houseSeed(betVault, USDC_MINT);
    await q('update tickets set seed_sig = $2, house_seed_micro = $3, updated_at = now() where id = $1', [row!.id, seedSig, (HOUSE_SEED * 2n).toString()]);
    return (await one<TicketRow>('select * from tickets where id = $1', [row!.id]))!;
  } catch (e) {
    await q(`update tickets set status = 'failed', updated_at = now() where id = $1 and create_sig is null`, [row!.id]);
    throw e;
  }
}

async function houseSeed(betVault: PublicKey, mint: PublicKey) {
  const t = treasury(); const pm = pmFor(t, mint);
  const yes = await pm.ix.betCommit({ signer: t.publicKey, betVault, side: 'yes', amount: Number(HOUSE_SEED), collateralMint: mint });
  const no = await pm.ix.betCommit({ signer: t.publicKey, betVault, side: 'no', amount: Number(HOUSE_SEED), collateralMint: mint });
  const sig = await send([cu(200_000), yes, no], [t]);
  const tk = await one<{ id: string }>('select id from tickets where bet_vault = $1', [betVault.toBase58()]);
  if (tk) for (const side of ['yes', 'no']) await q(`insert into stakes (ticket_id, user_id, wallet, wallet_kind, side, amount, sig) values ($1, null, $2, 'house', $3, $4, $5) on conflict (sig) do nothing`, [tk.id, t.publicKey.toBase58(), side, HOUSE_SEED.toString(), `${sig}:${side}`]);
  return sig;
}

/** Once per account: send $5 of Circle devnet USDC from the Ticket treasury. New accounts and accounts that only received legacy mUSDC are eligible (welcome_usdc_at). Users who already received practice money keep it. */
export async function fundPractice(userId: string) {
  // Our own test accounts never draw from the treasury unless an operator turns that on (each test run used to cost $5).
  if (process.env.TICKET_TEST_GRANTS !== '1' && (await one<{ is_test: boolean }>('select is_test from users where id = $1', [userId]))?.is_test) return null;
  const claimed = await one<{ seat_pubkey: string; wallet_login: string | null }>(
    `update users set welcome_usdc_at = now() where id = $1 and welcome_usdc_at is null returning seat_pubkey, wallet_login`,
    [userId],
  );
  if (!claimed) return null;
  const t = treasury();
  const dest = new PublicKey(claimed.wallet_login || claimed.seat_pubkey);
  const seat = new PublicKey(claimed.seat_pubkey);
  const toSeat = dest.equals(seat);
  try {
    const bal = await getAccount(conn(), ataOf(USDC_MINT, t.publicKey)).then((a) => a.amount).catch(() => 0n);
    if (bal < PRACTICE_USDC + TREASURY_RESERVE) throw new Error(LOW_TREASURY);
    const ixs = [
      ataIx(t.publicKey, dest, USDC_MINT),
      createTransferCheckedInstruction(ataOf(USDC_MINT, t.publicKey), USDC_MINT, ataOf(USDC_MINT, dest), t.publicKey, PRACTICE_USDC, 6),
    ];
    if (toSeat) ixs.unshift(SystemProgram.transfer({ fromPubkey: t.publicKey, toPubkey: seat, lamports: Math.round(PRACTICE_SOL * LAMPORTS_PER_SOL) }));
    const sig = await send(ixs, [t]);
    await q('insert into money_moves(user_id, kind, amount, sig) values ($1, $2, $3, $4)', [userId, 'practice', PRACTICE_USDC.toString(), sig]);
    return sig;
  } catch (e) {
    await q('update users set welcome_usdc_at = null where id = $1', [userId]);
    throw e;
  }
}

export async function ticketBySlug(slug: string) { return one<TicketRow>('select * from tickets where slug = $1', [slug]); }

function checkStake(t: TicketRow, side: string, amount: bigint) {
  if (side !== 'yes' && side !== 'no') throw new Error('Pick Yes or No.');
  if (amount < MIN_STAKE) throw new Error('The smallest ticket is 1 practice dollar.');
  if (amount > MAX_STAKE) throw new Error('The biggest ticket is 250 practice dollars.');
  if (t.status !== 'open') throw new Error('This ticket is closed. No new stakes.');
  if (new Date(t.commit_end).getTime() - Date.now() < 15_000) throw new Error('This ticket is closing. No new stakes.');
}

/** No-wallet account: the server signs with the account's own ticket wallet (seat). */
export async function stakeWithSeat(userId: string, slug: string, side: 'yes' | 'no', amount: bigint) {
  const t = await ticketBySlug(slug); if (!t?.bet_vault) throw new Error('That ticket does not exist.');
  checkStake(t, side, amount);
  const mint = ticketMint(t);
  const seat = await seatOf(userId);
  const bal = await getAccount(conn(), ataOf(mint, seat.publicKey)).then((a) => a.amount).catch(() => 0n);
  if (bal < amount) throw new Error('You do not have enough practice money for that ticket.');
  const ix = await pmFor(treasury(), mint).ix.betCommit({ signer: seat.publicKey, betVault: new PublicKey(t.bet_vault), side, amount: Number(amount), collateralMint: mint });
  const sig = await send([cu(200_000), ix], [seat]);
  await q(`insert into stakes (ticket_id, user_id, wallet, wallet_kind, side, amount, sig) values ($1,$2,$3,'seat',$4,$5,$6)`, [t.id, userId, seat.publicKey.toBase58(), side, amount.toString(), sig]);
  return sig;
}

/** Solflare: build an unsigned transaction the wallet signs and pays for. */
export async function stakeTxForWallet(slug: string, wallet: PublicKey, side: 'yes' | 'no', amount: bigint) {
  const t = await ticketBySlug(slug); if (!t?.bet_vault) throw new Error('That ticket does not exist.');
  checkStake(t, side, amount);
  const mint = ticketMint(t);
  const ix = await pmFor(treasury(), mint).ix.betCommit({ signer: wallet, betVault: new PublicKey(t.bet_vault), side, amount: Number(amount), collateralMint: mint });
  const { blockhash, lastValidBlockHeight } = await conn().getLatestBlockhash('confirmed');
  const tx = new Transaction({ feePayer: wallet, blockhash, lastValidBlockHeight }).add(cu(200_000), ix);
  return tx.serialize({ requireAllSignatures: false, verifySignatures: false }).toString('base64');
}

/** Records a wallet-signed stake after checking the confirmed transaction really is that commit. */
export async function confirmWalletStake(userId: string, slug: string, wallet: string, sig: string) {
  const t = await ticketBySlug(slug); if (!t?.bet_vault) throw new Error('That ticket does not exist.');
  if (!/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(sig)) throw new Error('That is not a transaction signature.');
  const tx = await conn().getTransaction(sig, { commitment: 'confirmed', maxSupportedTransactionVersion: 0 });
  if (!tx || tx.meta?.err) throw new Error('That transaction did not land.');
  const keys = tx.transaction.message.getAccountKeys().staticAccountKeys.map((k) => k.toBase58());
  if (keys[0] !== wallet || !keys.includes(t.bet_vault)) throw new Error('That transaction is not a stake on this ticket.');
  const before = await one('select 1 from stakes where sig = $1', [sig]); if (before) return;
  const pos = await readPosition(new PublicKey(t.bet_vault), new PublicKey(wallet));
  const prev = await q<{ side: string; s: string }>(`select side, coalesce(sum(amount),0)::text s from stakes where ticket_id = $1 and wallet = $2 group by side`, [t.id, wallet]);
  const had = (sd: string) => BigInt(prev.find((p) => p.side === sd)?.s ?? '0');
  const dy = (pos?.yes ?? 0n) - had('yes'), dn = (pos?.no ?? 0n) - had('no');
  const side = dy > 0n ? 'yes' : 'no'; const amount = dy > 0n ? dy : dn;
  if (amount <= 0n) throw new Error('We could not find that stake on chain yet. Try again in a moment.');
  await q(`insert into stakes (ticket_id, user_id, wallet, wallet_kind, side, amount, sig) values ($1,$2,$3,'solflare',$4,$5,$6) on conflict (sig) do nothing`, [t.id, userId, wallet, side, amount.toString(), sig]);
}

/** Claim (after settle) or refund (vault never launched) for a seat. Wallet users get the same as an unsigned tx. */
export async function payoutIx(t: TicketRow, owner: PublicKey) {
  const v = await readVault(new PublicKey(t.bet_vault!)); if (!v) throw new Error('That ticket is not on chain.');
  const mint = ticketMint(t);
  const pm = pmFor(treasury(), mint);
  if (v.settled) return { kind: 'claim' as const, ix: await pm.ix.claimBet({ signer: owner, betVault: new PublicKey(t.bet_vault!), collateralMint: mint }) };
  if (!v.launched && Math.floor(Date.now() / 1000) >= v.commitEndTs) return { kind: 'refund' as const, ix: await pm.ix.refundBet({ signer: owner, betVault: new PublicKey(t.bet_vault!), collateralMint: mint }) };
  throw new Error('Nothing to collect yet.');
}

export async function collectForSeat(userId: string | null, t: TicketRow, seat: Keypair) {
  const owner = seat.publicKey;
  const done = await one('select 1 from payouts where ticket_id = $1 and wallet = $2', [t.id, owner.toBase58()]); if (done) return null;
  const pos = await readPosition(new PublicKey(t.bet_vault!), owner); if (!pos || pos.yes + pos.no === 0n) return null;
  const mint = ticketMint(t);
  const before = await getAccount(conn(), ataOf(mint, owner)).then((a) => a.amount).catch(() => 0n);
  const { kind, ix } = await payoutIx(t, owner);
  const sig = await send([cu(200_000), ataIx(treasury().publicKey, owner, mint), ix], [seat]);
  const after = await getAccount(conn(), ataOf(mint, owner)).then((a) => a.amount).catch(() => before);
  await q(`insert into payouts (ticket_id, user_id, wallet, kind, amount, sig) values ($1,$2,$3,$4,$5,$6) on conflict do nothing`, [t.id, userId, owner.toBase58(), kind, (after - before).toString(), sig]);
  return { kind, sig, amount: after - before };
}

export async function payoutTxForWallet(t: TicketRow, wallet: PublicKey) {
  const { kind, ix } = await payoutIx(t, wallet);
  const { blockhash, lastValidBlockHeight } = await conn().getLatestBlockhash('confirmed');
  const mint = ticketMint(t);
  const tx = new Transaction({ feePayer: wallet, blockhash, lastValidBlockHeight }).add(cu(200_000), ataIx(wallet, wallet, mint), ix);
  return { kind, tx: tx.serialize({ requireAllSignatures: false, verifySignatures: false }).toString('base64') };
}

/** Attester resolves an official ticket. The evidence page is fetched now and its sha256 goes on chain. */
export async function resolveOfficial(slug: string, side: 'yes' | 'no', evidenceUrl: string, observed: string) {
  const t = await ticketBySlug(slug); if (!t || t.lane !== 'official' || !t.bet_vault) throw new Error('Not an official ticket.');
  const v = await readVault(new PublicKey(t.bet_vault)); if (!v?.market) throw new Error('This ticket never launched.');
  const u = new URL(evidenceUrl); if (u.protocol !== 'https:') throw new Error('Evidence must be an https link.');
  const res = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 TicketResolver' }, redirect: 'follow' });
  const body = Buffer.from(await res.arrayBuffer());
  const evidenceHash = sha256Hex(Buffer.concat([Buffer.from(evidenceUrl + '\n'), body]));
  const sig = await send([cu(200_000), oracleIx.resolveOfficial({ attester: attester().publicKey, betVault: new PublicKey(t.bet_vault), market: new PublicKey(v.market), side: side === 'yes' ? 1 : 2, evidenceHashHex: evidenceHash })], [attester()]);
  await q(`update tickets set status = 'resolved', outcome = $2, evidence_url = $3, evidence_hash = $4, observed = $5, resolve_sig = $6, updated_at = now() where id = $1`, [t.id, side, evidenceUrl, evidenceHash, observed.slice(0, 300), sig]);
  return { sig, evidenceHash, httpStatus: res.status };
}

export type KeeperAction = { slug: string; step: string; ok: boolean; detail?: string };

/** Moves every ticket along: launch -> resolve (price, combo) -> settle -> pay seats; void and refund when nothing can resolve. Idempotent. */
export async function runKeeper(source: string): Promise<KeeperAction[]> {
  const actions: KeeperAction[] = [];
  const run = await one<{ id: string }>('insert into keeper_runs(source) values ($1) returning id', [source]);
  const t = treasury();
  const rows = await q<TicketRow>(`select * from tickets where status in ('open','live','resolved','refunding') order by market_end asc limit 40`);
  const nowS = await chainNow();
  for (const r of rows) {
    const bv = new PublicKey(r.bet_vault!);
    const act = (step: string, ok: boolean, detail?: string) => actions.push({ slug: r.slug, step, ok, detail: detail && detail.length > 900 ? detail.slice(0, 200) + ' … ' + detail.slice(-700) : detail });
    const mint = ticketMint(r);
    const pm = pmFor(t, mint);
    try {
      const v = await readVault(bv); if (!v) { act('read', false, 'vault missing'); continue; }
      if (r.status === 'open' && nowS >= v.commitEndTs) {
        const launchable = v.yesTotal > 0n && v.noTotal > 0n && v.yesTotal + v.noTotal >= v.minTotal && (() => { const p = oddsBps(v.yesTotal, v.noTotal); return p >= 100 && p <= 9900; })() && v.marketEndTs > nowS + 300;
        if (!v.launched && launchable) {
          const marketId = newId();
          const ix = await pm.ix.launchBetVault({ payer: t.publicKey, betVault: bv, marketId, collateralMint: mint });
          const sig = await send([cu(1_400_000), ix], [t]); // pm-AMM SDK uses CU.HEAVY (1.4M) for launch; skewed odds need more than 400k
          await q(`update tickets set status = 'live', market_pda = $2, launch_sig = $3, updated_at = now() where id = $1`, [r.id, pm.marketPda(marketId).toBase58(), sig]);
          act('launch', true, sig);
        } else if (!v.launched) {
          await q(`update tickets set status = 'refunding', updated_at = now() where id = $1`, [r.id]); act('refunding', true, 'could not launch');
        } else { await q(`update tickets set status = 'live', market_pda = $2, updated_at = now() where id = $1`, [r.id, v.market]); }
        continue;
      }
      if (r.status === 'refunding') { await refundSeats(r, actions); continue; }
      if (r.status === 'live' && v.market && nowS >= v.marketEndTs) {
        const market = new PublicKey(v.market);
        const rule = decodeRule((await conn().getAccountInfo(rulePda(bv)))?.data as Buffer ?? Buffer.alloc(0));
        if (rule?.resolved) {
          await q(`update tickets set status = 'resolved', outcome = $2, updated_at = now() where id = $1`, [r.id, rule.outcome === 1 ? 'yes' : 'no']);
        } else if (r.lane === 'price') {
          const pa = new PublicKey(r.price_account!);
          const info = await conn().getAccountInfo(pa); const p = info ? decodePriceUpdate(info.data as Buffer) : null;
          if (p && p.publishTime >= v.marketEndTs) {
            try {
              const sig = await send([cu(250_000), oracleIx.resolvePrice({ betVault: bv, market, priceAccount: pa })], [t]);
              const after = decodeRule((await conn().getAccountInfo(rulePda(bv)))!.data as Buffer)!;
              const shown = (Number(after.observedPrice) * 10 ** after.expo).toFixed(4);
              await q(`update tickets set status = 'resolved', outcome = $2, resolve_sig = $3, observed = $4, evidence_url = $5, updated_at = now() where id = $1`,
                [r.id, after.outcome === 1 ? 'yes' : 'no', sig, `Pyth SOL/USD ${shown} published ${new Date(after.observedTime * 1000).toISOString()}`, `https://explorer.solana.com/tx/${sig}?cluster=devnet`]);
              act('resolve price', true, sig);
            } catch (e) { act('resolve price', false, e instanceof ChainError ? e.detail : String(e)); }
          } else act('resolve price', false, 'waiting for a Pyth update after the end time');
        } else if (r.lane === 'combo') {
          const legs = await q<TicketRow>('select * from tickets where id = any($1::uuid[])', [[r.leg_a, r.leg_b]]);
          const a = legs.find((x) => x.id === r.leg_a)!, b = legs.find((x) => x.id === r.leg_b)!;
          const va = await readVault(new PublicKey(a.bet_vault!)), vb = await readVault(new PublicKey(b.bet_vault!));
          if (va?.settled && vb?.settled && !va.voided && !vb.voided) {
            const sig = await send([cu(250_000), oracleIx.resolveCombo({ betVault: bv, market, legA: new PublicKey(a.bet_vault!), legB: new PublicKey(b.bet_vault!) })], [t]);
            const after = decodeRule((await conn().getAccountInfo(rulePda(bv)))!.data as Buffer)!;
            await q(`update tickets set status = 'resolved', outcome = $2, resolve_sig = $3, observed = $4, updated_at = now() where id = $1`, [r.id, after.outcome === 1 ? 'yes' : 'no', sig, `Leg 1 ${va.winningSide === 1 ? 'Yes' : 'No'}, leg 2 ${vb.winningSide === 1 ? 'Yes' : 'No'}`]);
            act('resolve combo', true, sig);
          } else if (va?.voided || vb?.voided) act('resolve combo', false, 'a leg was voided, combo will refund after its grace');
        }
        // Nobody resolved in time: pm-AMM lets anyone void, then everyone is refunded.
        if (!rule?.resolved && nowS >= v.marketEndTs + r.void_grace_secs && !v.voided) {
          const ix = await pm.ix.voidBetVault({ signer: t.publicKey, betVault: bv, market, collateralMint: mint });
          const sig = await send([cu(400_000), ix], [t]); // pm-AMM SDK CU.DEFAULT
          await q(`update tickets set status = 'voided', void_sig = $2, updated_at = now() where id = $1`, [r.id, sig]); act('void', true, sig);
          await paySeats({ ...r, status: 'voided' }, actions);
        }
        continue;
      }
      if (r.status === 'resolved' && v.market) {
        if (!v.settled) {
          const ix = await pm.ix.settleBetVault({ signer: t.publicKey, betVault: bv, market: new PublicKey(v.market), collateralMint: mint });
          const sig = await send([cu(400_000), ix], [t]); // pm-AMM SDK CU.DEFAULT
          await q(`update tickets set settle_sig = $2, updated_at = now() where id = $1`, [r.id, sig]); act('settle', true, sig);
        }
        await q(`update tickets set status = 'settled', updated_at = now() where id = $1`, [r.id]);
        await paySeats(r, actions);
      }
    } catch (e) { act('error', false, e instanceof ChainError ? e.detail : String(e)); }
  }
  await q('update keeper_runs set finished_at = now(), actions = $2 where id = $1', [run!.id, JSON.stringify(actions)]);
  return actions;
}

async function seatsOn(r: TicketRow) {
  return q<{ user_id: string | null; wallet: string; wallet_kind: string }>(`select distinct user_id, wallet, wallet_kind from stakes where ticket_id = $1 and wallet_kind in ('seat','house')`, [r.id]);
}
async function paySeats(r: TicketRow, actions: KeeperAction[]) {
  for (const s of await seatsOn(r)) {
    try {
      const kp = s.wallet_kind === 'house' ? treasury() : await seatOf(s.user_id!);
      const res = await collectForSeat(s.user_id, r, kp);
      if (res) actions.push({ slug: r.slug, step: `pay ${res.kind}`, ok: true, detail: `${s.wallet.slice(0, 4)} ${res.amount}` });
    } catch (e) { actions.push({ slug: r.slug, step: 'pay', ok: false, detail: String(e).slice(0, 200) }); }
  }
}
const refundSeats = paySeats;

export type TicketPublic = ReturnType<typeof publicTicket>;
export function publicTicket(t: TicketRow, v: VaultView | null, real: { people: number; staked: string; faces: { a: string; n: string }[] } = { people: 0, staked: '0', faces: [] }) {
  const yes = v?.yesTotal ?? 0n, no = v?.noTotal ?? 0n;
  return {
    id: t.id, slug: t.slug, lane: t.lane, category: t.category, title: t.title, yesMeans: t.yes_means, noMeans: t.no_means, rule: t.rule_text, ruleHash: t.rule_hash,
    source: { name: t.source_name, url: t.source_url }, note: t.note, closesAt: t.commit_end, resolvesAt: t.market_end, voidGraceSecs: t.void_grace_secs,
    status: t.status, outcome: t.outcome, evidenceUrl: t.evidence_url, evidenceHash: t.evidence_hash, observed: t.observed, featured: t.featured,
    yesBps: oddsBps(yes, no), pot: (yes + no).toString(), yesTotal: yes.toString(), noTotal: no.toString(), bettors: real.people, realStaked: real.staked, faces: real.faces, houseSeed: t.house_seed_micro,
    betVault: t.bet_vault, rulePda: t.rule_pda, market: v?.market ?? t.market_pda, priceBps: v?.priceBps ?? null,
    strike: t.strike_raw && t.expo !== null ? Number(t.strike_raw) * 10 ** t.expo : null, above: t.above,
    legs: t.leg_a ? { a: t.leg_a, b: t.leg_b, sideA: t.side_a, sideB: t.side_b } : null,
    collateralMint: t.collateral_mint || MUSDC_MINT_STR,
    sigs: { create: t.create_sig, seed: t.seed_sig, launch: t.launch_sig, resolve: t.resolve_sig, settle: t.settle_sig, void: t.void_sig },
  };
}
export { payoutIfWin, readVault, readPosition };
