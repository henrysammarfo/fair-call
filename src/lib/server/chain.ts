import 'server-only';
import {
  Connection, Keypair, PublicKey, Transaction, TransactionInstruction, SystemProgram,
  LAMPORTS_PER_SOL, SendTransactionError,
} from '@solana/web3.js';
import {
  createAssociatedTokenAccountIdempotentInstruction, getAssociatedTokenAddressSync,
  createTransferCheckedInstruction, getAccount, TOKEN_PROGRAM_ID, createMintToInstruction } from '@solana/spl-token';
import { createHash } from 'node:crypto';
import bs58 from 'bs58';
import { env } from './env';

/** Our own Rust program (program/src/lib.rs): markets, the pUSD vault, and verdict receipts. */
export const PROGRAM_ID = new PublicKey(process.env.FAIRCALL_PROGRAM_ID || '9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo');
export const MEMO_PROGRAM = new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr');
export const DECIMALS = 6;
export const MICRO = 1_000_000;

let _conn: Connection | null = null;
export const conn = () => (_conn ??= new Connection(env.rpcUrl, { commitment: 'confirmed' }));

function kpFrom(secret: string): Keypair {
  const s = secret.trim();
  return Keypair.fromSecretKey(s.startsWith('[') ? Uint8Array.from(JSON.parse(s)) : bs58.decode(s));
}
let _t: Keypair | null = null, _r: Keypair | null = null;
export const treasury = () => (_t ??= kpFrom(env.treasurySecret));
export const referee = () => (_r ??= kpFrom(env.refereeSecret));
export const mint = () => new PublicKey(env.mint);
/** Our own token, FCALL ("Fair Call"). The treasury is its mint authority, so the FCALL faucet and FCALL market seeds are minted. */
export const FCALL_MINT = process.env.FCALL_MINT || '8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53';
export const fcallMint = () => new PublicKey(FCALL_MINT);
export type Tok = 'USDC' | 'FCALL';
export const tokenOf = (m: string | null | undefined): Tok => (m && m === env.mint ? 'USDC' : 'FCALL');
export const mintOf = (t: Tok) => (t === 'FCALL' ? fcallMint() : mint());
export const ata = (owner: PublicKey, m: PublicKey = mint()) => getAssociatedTokenAddressSync(m, owner, true);


export class ChainError extends Error {
  constructor(public friendly: string, public detail: string) { super(friendly); }
}

/** Plain words for the errors people can actually hit. Everything else is "network busy". */
function friendly(detail: string): string {
  if (/InsufficientFunds|insufficient funds|0x1\b/.test(detail)) return 'You do not have enough USDC for that. Add USDC with Pollar on Me.';
  if (/DeadlinePassed|NotOpen|0x1771|0x1770/i.test(detail)) return 'This question has closed. No more trades.';
  if (/Slippage|MinOutput|slippage/i.test(detail)) return 'The price moved while you were deciding. Try again.';
  if (/blockhash|Blockhash|timed out|429|fetch failed|ECONN/i.test(detail)) return 'The network is busy. Try again in a moment.';
  return 'That did not go through. Nothing was taken. Try again.';
}

/** Treasury pays every network fee. Retries once on a stale blockhash. Returns the signature. */
export async function send(ixs: TransactionInstruction[], signers: Keypair[], feePayer: Keypair = treasury()): Promise<string> {
  const c = conn();
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { blockhash, lastValidBlockHeight } = await c.getLatestBlockhash('confirmed');
      const tx = new Transaction({ feePayer: feePayer.publicKey, blockhash, lastValidBlockHeight }).add(...ixs);
      const uniq = [feePayer, ...signers].filter((k, i, a) => a.findIndex((x) => x.publicKey.equals(k.publicKey)) === i);
      tx.sign(...uniq);
      const sig = await c.sendRawTransaction(tx.serialize(), { skipPreflight: false, maxRetries: 3 });
      const res = await c.confirmTransaction({ signature: sig, blockhash, lastValidBlockHeight }, 'confirmed');
      if (res.value.err) throw new Error('failed on chain: ' + JSON.stringify(res.value.err));
      return sig;
    } catch (e) {
      lastErr = e;
      let detail = e instanceof Error ? e.message : String(e);
      if (e instanceof SendTransactionError) {
        const logs = await e.getLogs(c).catch(() => [] as string[]);
        detail += ' | ' + (logs || []).slice(-6).join(' | ');
      }
      const retryable = /blockhash|Blockhash|block height exceeded|429|fetch failed|ECONNRESET|timed out/i.test(detail);
      if (!retryable || attempt === 2) throw new ChainError(friendly(detail), detail.slice(0, 1500));
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw lastErr;
}

const ensureAta = (owner: PublicKey, m: PublicKey = mint()) =>
  createAssociatedTokenAccountIdempotentInstruction(treasury().publicKey, ata(owner, m), owner, m);

export async function chainNow(): Promise<number> {
  // RPC nodes sometimes do not have the newest block yet: step back a few slots, then fall back to the clock.
  const slot = await conn().getSlot('confirmed');
  for (const back of [0, 2, 8]) { try { const t = await conn().getBlockTime(slot - back); if (t) return t; } catch { /* try an older slot */ } }
  return Math.floor(Date.now() / 1000);
}

/** Circle devnet USDC cannot be minted by us: new money comes from the treasury's balance (funded from Circle's faucet
 *  and the Pollar Sandbox ramp). Returns null when the treasury is too low; the app then points people to Add USDC with Pollar. */
export async function fundFromTreasury(owner: PublicKey, micro: bigint): Promise<string | null> {
  if ((await tokenBalance(treasury().publicKey)) < micro) return null;
  return send([ensureAta(owner), createTransferCheckedInstruction(ata(treasury().publicKey), mint(), ata(owner), treasury().publicKey, micro, DECIMALS)], []);
}
export async function mintFcall(owner: PublicKey, micro: bigint): Promise<string> {
  const m = fcallMint();
  return send([ensureAta(owner, m), createMintToInstruction(m, ata(owner, m), treasury().publicKey, micro)], []);
}
export const treasuryBalance = () => tokenBalance(treasury().publicKey);
/** Each market stores the token it was opened with. Old markets keep settling in their own token. */
const _mints = new Map<string, PublicKey>();
export async function marketMint(marketAddr: string): Promise<PublicKey> {
  const hit = _mints.get(marketAddr); if (hit) return hit;
  const info = await conn().getAccountInfo(new PublicKey(marketAddr), 'confirmed');
  if (!info) throw new ChainError('This market is not on chain.', 'no market account');
  const m = new PublicKey(info.data.subarray(48, 80)); _mints.set(marketAddr, m); return m;
}

export async function memo(text: string): Promise<string> {
  const ix = new TransactionInstruction({
    programId: MEMO_PROGRAM, keys: [{ pubkey: referee().publicKey, isSigner: true, isWritable: false }], data: Buffer.from(text, 'utf8'),
  });
  return send([ix], [referee()]);
}

/** Keeps the referee topped up with a little SOL. The treasury pays all fees and rent, so this is only a safety margin. */
export async function topUpReferee(minSol = 0.3, toSol = 1) {
  const bal = await conn().getBalance(referee().publicKey);
  if (bal >= minSol * LAMPORTS_PER_SOL) return null;
  return send([SystemProgram.transfer({ fromPubkey: treasury().publicKey, toPubkey: referee().publicKey, lamports: Math.round(toSol * LAMPORTS_PER_SOL - bal) })], []);
}

const disc = (name: string) => createHash('sha256').update(name).digest().subarray(0, 8);
const u64 = (n: bigint | number) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(n)); return b; };
const i64 = (n: number) => { const b = Buffer.alloc(8); b.writeBigInt64LE(BigInt(n)); return b; };
const hex32 = (h: string) => { const b = Buffer.from(h.replace(/^0x/, '').slice(0, 64).padEnd(64, '0'), 'hex'); return b; };
const SIDE = { yes: 1, no: 2 } as const;
const TOKEN = TOKEN_PROGRAM_ID;
export const marketPda = (id: bigint) => PublicKey.findProgramAddressSync([Buffer.from('market'), u64(id)], PROGRAM_ID)[0];
export const vaultPda = (market: PublicKey) => PublicKey.findProgramAddressSync([Buffer.from('vault'), market.toBuffer()], PROGRAM_ID)[0];
export const positionPda = (market: PublicKey, owner: PublicKey) => PublicKey.findProgramAddressSync([Buffer.from('pos'), market.toBuffer(), owner.toBuffer()], PROGRAM_ID)[0];
const acct = (pubkey: PublicKey, isSigner = false, isWritable = false) => ({ pubkey, isSigner, isWritable });

function betIx(owner: PublicKey, market: PublicKey, side: 'yes' | 'no', amount: bigint, m: PublicKey = mint()) {
  return new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [acct(owner, true), acct(treasury().publicKey, true, true), acct(market, false, true), acct(vaultPda(market), false, true), acct(ata(owner, m), false, true),
      acct(positionPda(market, owner), false, true), acct(SystemProgram.programId), acct(TOKEN)],
    data: Buffer.concat([disc('global:bet'), Buffer.from([SIDE[side]]), u64(amount)]),
  });
}

/** Opens a market in our own Fair Call program: rules fingerprint locked, vault created, and the house seeds both sides equally so the odds start at 50/50. */
export async function createMarketOnChain(opts: { endTs: number; ruleHash: string; seedUsd: number; token?: Tok }) {
  const ref = referee(), t = treasury();
  const id = BigInt(Math.floor(Math.random() * 2 ** 48));
  const market = marketPda(id);
  const m = mintOf(opts.token ?? 'USDC'); const fc = opts.token === 'FCALL';
  let seed = BigInt(Math.round(opts.seedUsd * MICRO));
  if (!fc && seed > 0n && (await tokenBalance(t.publicKey, m)) < seed * 2n) seed = 0n; // house too low: open at 50/50 with no seed
  const create = new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [acct(ref.publicKey, true), acct(t.publicKey, true, true), acct(m), acct(market, false, true), acct(vaultPda(market), false, true), acct(SystemProgram.programId), acct(TOKEN)],
    data: Buffer.concat([disc('global:create_market'), u64(id), hex32(opts.ruleHash), i64(opts.endTs)]),
  });
  const ixs = [create];
  if (fc && seed > 0n) ixs.unshift(ensureAta(t.publicKey, m), createMintToInstruction(m, ata(t.publicKey, m), t.publicKey, seed * 2n));
  if (seed > 0n) ixs.push(betIx(t.publicKey, market, 'yes', seed, m), betIx(t.publicKey, market, 'no', seed, m));
  _mints.set(market.toBase58(), m);
  const sig = await send(ixs, [ref]);
  return { marketId: id.toString(), marketPda: market.toBase58(), sig, seed: seed.toString() };
}

export async function bet(seat: Keypair, marketAddr: string, side: 'yes' | 'no', amount: bigint) {
  const m = await marketMint(marketAddr);
  return send([ensureAta(seat.publicKey, m), betIx(seat.publicKey, new PublicKey(marketAddr), side, amount, m)], [seat]);
}

/** Writes the verdict into the program: outcome, how many referees agreed, and hashes of the evidence and of every referee answer. */
export async function settleOnChain(marketAddr: string, outcome: 'yes' | 'no' | 'refund', agree: number, evidenceHash: string, votesHash: string) {
  const code = outcome === 'yes' ? 1 : outcome === 'no' ? 2 : 3;
  const ix = new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [acct(referee().publicKey, true), acct(new PublicKey(marketAddr), false, true)],
    data: Buffer.concat([disc('global:settle'), Buffer.from([code, agree]), hex32(evidenceHash), hex32(votesHash)]),
  });
  return send([ix], [referee()]);
}

export async function claim(seat: Keypair, marketAddr: string) {
  const market = new PublicKey(marketAddr); const m = await marketMint(marketAddr);
  const ix = new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [acct(seat.publicKey, true), acct(market), acct(vaultPda(market), false, true), acct(ata(seat.publicKey, m), false, true), acct(positionPda(market, seat.publicKey), false, true), acct(TOKEN)],
    data: disc('global:claim'),
  });
  return send([ensureAta(seat.publicKey, m), ix], [seat]);
}

export type OnChainMarket = { id: bigint; authority: string; ruleHash: string; endTs: number; yesPool: bigint; noPool: bigint; status: number; agree: number; evidenceHash: string; votesHash: string; price: number };
export async function marketState(marketAddr: string): Promise<OnChainMarket | null> {
  const info = await conn().getAccountInfo(new PublicKey(marketAddr), 'confirmed');
  if (!info || !info.owner.equals(PROGRAM_ID)) return null;
  const d = info.data; let o = 8;
  const id = d.readBigUInt64LE(o); o += 8;
  const authority = new PublicKey(d.subarray(o, o + 32)).toBase58(); o += 32 * 3;
  const ruleHash = d.subarray(o, o + 32).toString('hex'); o += 32;
  const endTs = Number(d.readBigInt64LE(o)); o += 16;
  const yesPool = d.readBigUInt64LE(o); o += 8;
  const noPool = d.readBigUInt64LE(o); o += 8;
  const status = d[o]; const agree = d[o + 1]; o += 2;
  const evidenceHash = d.subarray(o, o + 32).toString('hex'); o += 32;
  const votesHash = d.subarray(o, o + 32).toString('hex');
  const total = yesPool + noPool;
  return { id, authority, ruleHash, endTs, yesPool, noPool, status, agree, evidenceHash, votesHash, price: total > 0n ? Number(yesPool) / Number(total) : 0.5 };
}

export async function position(owner: PublicKey, marketAddr: string) {
  const info = await conn().getAccountInfo(positionPda(new PublicKey(marketAddr), owner), 'confirmed');
  if (!info) return { yes: 0n, no: 0n, claimed: false };
  const d = info.data; const o = 8 + 64;
  return { yes: d.readBigUInt64LE(o), no: d.readBigUInt64LE(o + 8), claimed: d[o + 16] === 1 };
}

export async function cashOut(seat: Keypair, to: PublicKey, micro: bigint) {
  return send([ensureAta(to), createTransferCheckedInstruction(ata(seat.publicKey), mint(), ata(to), seat.publicKey, micro, DECIMALS)], [seat]);
}

export async function tokenBalance(owner: PublicKey, m: PublicKey = mint()): Promise<bigint> {
  try { return (await getAccount(conn(), ata(owner, m))).amount; } catch { return 0n; }
}

export const explorer = (sig: string) => `https://explorer.solana.com/tx/${sig}?cluster=${env.cluster === 'localnet' ? 'custom&customUrl=http%3A%2F%2F127.0.0.1%3A8899' : 'devnet'}`;
export const explorerAddr = (a: string) => `https://explorer.solana.com/address/${a}?cluster=${env.cluster === 'localnet' ? 'custom&customUrl=http%3A%2F%2F127.0.0.1%3A8899' : 'devnet'}`;
