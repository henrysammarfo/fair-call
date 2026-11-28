import 'server-only';
import {
  Connection, Keypair, PublicKey, Transaction, TransactionInstruction, ComputeBudgetProgram, SystemProgram,
  LAMPORTS_PER_SOL, SendTransactionError,
} from '@solana/web3.js';
import {
  createAssociatedTokenAccountIdempotentInstruction, getAssociatedTokenAddressSync, createMintToInstruction,
  createTransferCheckedInstruction, getAccount,
} from '@solana/spl-token';
import { AnchorProvider, Wallet } from '@anchor-lang/core';
import { PmAmmClient, PROTOCOL_DAO, randomU48, mapAnchorError, type SwapDirection } from '@pm-amm/sdk';
import { i80f48ToNumber, priceFromReserves } from '@pm-amm/sdk/math';
import bs58 from 'bs58';
import { env } from './env';

export const PROGRAM_ID = new PublicKey('GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y');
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
export const ata = (owner: PublicKey, m: PublicKey = mint()) => getAssociatedTokenAddressSync(m, owner, true);

export function client(kp: Keypair) {
  const provider = new AnchorProvider(conn(), new Wallet(kp), { commitment: 'confirmed' });
  return PmAmmClient.fromProvider(provider, PROGRAM_ID, mint());
}

export class ChainError extends Error {
  constructor(public friendly: string, public detail: string) { super(friendly); }
}

/** Plain words for the errors people can actually hit. Everything else is "network busy". */
function friendly(detail: string): string {
  if (/InsufficientFunds|insufficient funds|0x1\b/.test(detail)) return 'You do not have enough practice money for that.';
  if (/MarketExpired|ended|Expired/i.test(detail)) return 'This question has closed. No more trades.';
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
      const mapped = mapAnchorError(e);
      if (mapped) detail = mapped.name + ': ' + detail;
      const retryable = /blockhash|Blockhash|block height exceeded|429|fetch failed|ECONNRESET|timed out/i.test(detail);
      if (!retryable || attempt === 2) throw new ChainError(friendly(detail), detail.slice(0, 1500));
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw lastErr;
}

const cu = (units: number) => ComputeBudgetProgram.setComputeUnitLimit({ units });
const ensureAta = (owner: PublicKey, m: PublicKey = mint()) =>
  createAssociatedTokenAccountIdempotentInstruction(treasury().publicKey, ata(owner, m), owner, m);

export async function chainNow(): Promise<number> {
  const slot = await conn().getSlot('confirmed');
  return (await conn().getBlockTime(slot)) ?? Math.floor(Date.now() / 1000);
}

/** Mint practice dollars to any owner. Treasury is the mint authority and pays. */
export async function mintPractice(owner: PublicKey, micro: bigint): Promise<string> {
  return send([ensureAta(owner), createMintToInstruction(mint(), ata(owner), treasury().publicKey, micro)], []);
}

export async function memo(text: string): Promise<string> {
  const ix = new TransactionInstruction({
    programId: MEMO_PROGRAM, keys: [{ pubkey: referee().publicKey, isSigner: true, isWritable: false }], data: Buffer.from(text, 'utf8'),
  });
  return send([ix], [referee()]);
}

/** Keeps the referee topped up with SOL, since the market program makes the market authority pay account rent. */
export async function topUpReferee(minSol = 0.3, toSol = 1) {
  const bal = await conn().getBalance(referee().publicKey);
  if (bal >= minSol * LAMPORTS_PER_SOL) return null;
  return send([SystemProgram.transfer({ fromPubkey: treasury().publicKey, toPubkey: referee().publicKey, lamports: Math.round(toSol * LAMPORTS_PER_SOL - bal) })], []);
}

export async function createMarketOnChain(opts: { name: string; endTs: number; liquidityUsd: number; priceBps?: number }) {
  await topUpReferee();
  const ref = referee();
  const c = client(ref);
  const marketId = randomU48();
  const market = c.marketPda(marketId);
  const amount = BigInt(Math.round(opts.liquidityUsd * MICRO));
  const ixs = [
    cu(1_400_000),
    await c.ix.initializeMarket({ authority: ref.publicKey, marketId, endTs: opts.endTs, name: opts.name.slice(0, 60), initialPriceBps: opts.priceBps ?? 5000, collateralMint: mint() }),
    ensureAta(ref.publicKey),
    ensureAta(PROTOCOL_DAO),
    createMintToInstruction(mint(), ata(ref.publicKey), treasury().publicKey, amount),
    await c.ix.depositLiquidity({ signer: ref.publicKey, market, amount, collateralMint: mint() }),
  ];
  const sig = await send(ixs, [ref]);
  return { marketId, marketPda: market.toBase58(), sig };
}

export type Dir = 'usdcToYes' | 'usdcToNo' | 'yesToUsdc' | 'noToUsdc';
export async function swap(seat: Keypair, marketPda: string, dir: Dir, amountIn: bigint, minOut: bigint = 0n) {
  const c = client(seat);
  const market = new PublicKey(marketPda);
  const ixs = [
    cu(1_400_000),
    ensureAta(seat.publicKey), ensureAta(seat.publicKey, c.yesMint(market)), ensureAta(seat.publicKey, c.noMint(market)),
    await c.ix.swap({ signer: seat.publicKey, market, direction: dir as SwapDirection, amountIn, minOutput: minOut, creatorAuthority: referee().publicKey, collateralMint: mint() }),
  ];
  return send(ixs, [seat]);
}

export async function claim(seat: Keypair, marketPda: string) {
  const c = client(seat);
  const market = new PublicKey(marketPda);
  const ixs = [
    cu(1_400_000),
    ensureAta(seat.publicKey), ensureAta(seat.publicKey, c.yesMint(market)), ensureAta(seat.publicKey, c.noMint(market)),
    await c.ix.claimWinnings({ signer: seat.publicKey, market, collateralMint: mint() }),
  ];
  return send(ixs, [seat]);
}

export async function resolveOnChain(marketPda: string, side: 'yes' | 'no') {
  const c = client(referee());
  return send([cu(400_000), await c.ix.resolveMarket({ signer: referee().publicKey, market: new PublicKey(marketPda), side })], [referee()]);
}

export async function cashOut(seat: Keypair, to: PublicKey, micro: bigint) {
  return send([ensureAta(to), createTransferCheckedInstruction(ata(seat.publicKey), mint(), ata(to), seat.publicKey, micro, DECIMALS)], [seat]);
}

export async function tokenBalance(owner: PublicKey, m: PublicKey = mint()): Promise<bigint> {
  try { return (await getAccount(conn(), ata(owner, m))).amount; } catch { return 0n; }
}

export async function marketState(marketPda: string) {
  const c = client(referee());
  const m = await c.fetchMarket(new PublicKey(marketPda));
  if (!m) return null;
  const now = Math.floor(Date.now() / 1000);
  const end = m.endTs.toNumber();
  const lZero = i80f48ToNumber(m.lZero);
  const lEff = lZero * Math.sqrt(Math.max(end - now, 1));
  const lLast = lZero * Math.sqrt(Math.max(end - m.lastAccrualTs.toNumber(), 1));
  const x = i80f48ToNumber(m.reserveYes) * (lEff / lLast);
  const y = i80f48ToNumber(m.reserveNo) * (lEff / lLast);
  const price = priceFromReserves(x, y, lEff);
  return { price: Number.isFinite(price) ? price : 0.5, endTs: end, resolved: !!m.resolved, x, y, lEff, yesMint: c.yesMint(new PublicKey(marketPda)), noMint: c.noMint(new PublicKey(marketPda)) };
}

export const explorer = (sig: string) => `https://explorer.solana.com/tx/${sig}?cluster=${env.cluster === 'localnet' ? 'custom&customUrl=http%3A%2F%2F127.0.0.1%3A8899' : 'devnet'}`;
export const explorerAddr = (a: string) => `https://explorer.solana.com/address/${a}?cluster=${env.cluster === 'localnet' ? 'custom&customUrl=http%3A%2F%2F127.0.0.1%3A8899' : 'devnet'}`;
