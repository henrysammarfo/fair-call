import 'server-only';
// Ticket (new, Dec 2026). pm-AMM bet vault access through the official SDK (@pm-amm/sdk 0.2.0).
// Amounts are always raw 6-dp integers here (the SDK's human-unit helpers floor float noise, see stress/BUGS.md K3).
import { Keypair, PublicKey, ComputeBudgetProgram, type TransactionInstruction } from '@solana/web3.js';
import { AnchorProvider, Wallet } from '@anchor-lang/core';
import { PmAmmClient, randomU48 } from '@pm-amm/sdk';
import { createAssociatedTokenAccountIdempotentInstruction, getAssociatedTokenAddressSync } from '@solana/spl-token';
import { conn } from '../chain';
import { PM_AMM_ID, MUSDC_MINT } from './oracle';

const clients = new Map<string, PmAmmClient>();
export function pmFor(kp: Keypair | PublicKey): PmAmmClient {
  const pub = kp instanceof Keypair ? kp.publicKey : kp;
  const key = pub.toBase58();
  let c = clients.get(key);
  if (!c) {
    const wallet = kp instanceof Keypair ? new Wallet(kp) : ({ publicKey: pub, signTransaction: async () => { throw new Error('read only'); }, signAllTransactions: async () => { throw new Error('read only'); } } as unknown as Wallet);
    c = PmAmmClient.fromProvider(new AnchorProvider(conn(), wallet, { commitment: 'confirmed' }), PM_AMM_ID, MUSDC_MINT);
    clients.set(key, c);
  }
  return c;
}
export const newId = () => randomU48();
export const cu = (units: number) => ComputeBudgetProgram.setComputeUnitLimit({ units });
export const ataIx = (payer: PublicKey, owner: PublicKey): TransactionInstruction =>
  createAssociatedTokenAccountIdempotentInstruction(payer, getAssociatedTokenAddressSync(MUSDC_MINT, owner, true), owner, MUSDC_MINT);
export const musdcAta = (owner: PublicKey) => getAssociatedTokenAddressSync(MUSDC_MINT, owner, true);

export type VaultView = {
  yesTotal: bigint; noTotal: bigint; commitCount: number; minTotal: bigint; commitEndTs: number; marketEndTs: number;
  launched: boolean; market: string | null; priceBps: number; settled: boolean; winningSide: number; voided: boolean; refunding: boolean; payoutPool: bigint;
};
const big = (x: { toString(): string }) => BigInt(x.toString());
export async function readVault(betVault: PublicKey): Promise<VaultView | null> {
  const v = await pmFor(PublicKey.default).fetchBetVault(betVault).catch(() => null);
  if (!v) return null;
  const mkt = v.market.toBase58();
  return {
    yesTotal: big(v.yesTotal), noTotal: big(v.noTotal), commitCount: Number(v.commitCount), minTotal: big(v.minTotal),
    commitEndTs: Number(v.commitEndTs.toString()), marketEndTs: Number(v.marketEndTs.toString()), launched: v.launched,
    market: mkt === PublicKey.default.toBase58() ? null : mkt, priceBps: Number(v.priceBps), settled: v.settled, winningSide: Number(v.winningSide),
    voided: v.voided, refunding: v.refunding, payoutPool: big(v.payoutPool),
  };
}
export async function readPosition(betVault: PublicKey, owner: PublicKey) {
  const p = await pmFor(PublicKey.default).fetchBetPosition(betVault, owner).catch(() => null);
  return p ? { yes: big(p.yesAmount), no: big(p.noAmount) } : null;
}
/** Yes share of the pot in bps, same floor maths as BetVault::raw_price_bps. */
export const oddsBps = (yes: bigint, no: bigint) => (yes + no === 0n ? 5000 : Number((yes * 10000n) / (yes + no)));
/** What a new stake pays if it wins and nothing else changes (no trades): stake / (side + stake) * (total + stake), floored. */
export function payoutIfWin(stake: bigint, side: 'yes' | 'no', yes: bigint, no: bigint) {
  const sideTotal = (side === 'yes' ? yes : no) + stake;
  return ((yes + no + stake) * stake) / sideTotal;
}
