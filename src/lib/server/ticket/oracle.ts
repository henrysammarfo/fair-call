import 'server-only';
// Ticket (new, Dec 2026). Client for programs/ticket_oracle. Anchor encoding: sha256("global:<ix>")[..8] + borsh args.
// Mirrors programs/ticket_oracle/tests/lib.cjs, which the on-chain test suite exercises against the real pm-AMM binary.
import { createHash } from 'node:crypto';
import { PublicKey, SystemProgram, TransactionInstruction, type AccountMeta } from '@solana/web3.js';
import { USDC_MINT as USDC_MINT_STR, MUSDC_MINT as MUSDC_MINT_STR } from '@/lib/tokens';

export const TICKET_PROGRAM_ID = new PublicKey(process.env.TICKET_PROGRAM_ID || '4hLmjUjqi3izKTsWrgh4zML5KdRcrWQRpnxNn8YXuBDS');
export const PM_AMM_ID = new PublicKey('GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y');
/** Circle's official Solana-devnet USDC. Default collateral for new tickets. */
export const USDC_MINT = new PublicKey(USDC_MINT_STR);
/** pm-AMM mock USDC. Only for tickets already opened with this mint. */
export const MUSDC_MINT = new PublicKey(MUSDC_MINT_STR);
export const PYTH_PUSH_ORACLE = new PublicKey('pythWSnswVUd12oZpeFP8e9CVaEqJg25g1Vtc2biRsT');
export const FEEDS = { SOL: 'ef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d' } as const;

const disc = (ns: string, name: string) => createHash('sha256').update(`${ns}:${name}`).digest().subarray(0, 8);
export const sha256Hex = (s: string | Buffer) => createHash('sha256').update(s).digest('hex');

export const configPda = () => PublicKey.findProgramAddressSync([Buffer.from('config')], TICKET_PROGRAM_ID)[0];
export const resolverPda = () => PublicKey.findProgramAddressSync([Buffer.from('resolver')], TICKET_PROGRAM_ID)[0];
export const rulePda = (betVault: PublicKey) => PublicKey.findProgramAddressSync([Buffer.from('rule'), betVault.toBuffer()], TICKET_PROGRAM_ID)[0];
export function pushFeedPda(feedIdHex: string, shard = 0) {
  const s = Buffer.alloc(2); s.writeUInt16LE(shard);
  return PublicKey.findProgramAddressSync([s, Buffer.from(feedIdHex, 'hex')], PYTH_PUSH_ORACLE)[0];
}

const i64 = (v: bigint | number) => { const b = Buffer.alloc(8); b.writeBigInt64LE(BigInt(v)); return b; };
const i32 = (v: number) => { const b = Buffer.alloc(4); b.writeInt32LE(v); return b; };
const h32 = (hex: string) => { const b = Buffer.from(hex, 'hex'); if (b.length !== 32) throw new Error('need 32 bytes'); return b; };
const m = (pubkey: PublicKey, isSigner: boolean, isWritable: boolean): AccountMeta => ({ pubkey, isSigner, isWritable });
const ix = (name: string, keys: AccountMeta[], data: Buffer = Buffer.alloc(0)) =>
  new TransactionInstruction({ programId: TICKET_PROGRAM_ID, keys, data: Buffer.concat([disc('global', name), data]) });
const ruleKeys = (admin: PublicKey, betVault: PublicKey) => [m(admin, true, true), m(configPda(), false, false), m(betVault, false, false), m(resolverPda(), false, false), m(rulePda(betVault), false, true), m(SystemProgram.programId, false, false)];

export const oracleIx = {
  initConfig: (admin: PublicKey, attester: PublicKey) => ix('init_config', [m(admin, true, true), m(configPda(), false, true), m(SystemProgram.programId, false, false)], attester.toBuffer()),
  createPriceRule: (p: { admin: PublicKey; betVault: PublicKey; ruleHashHex: string; priceAccount: PublicKey; feedIdHex: string; strikeRaw: bigint; expo: number; above: boolean; maxDelaySecs: number }) =>
    ix('create_price_rule', ruleKeys(p.admin, p.betVault), Buffer.concat([h32(p.ruleHashHex), p.priceAccount.toBuffer(), h32(p.feedIdHex), i64(p.strikeRaw), i32(p.expo), Buffer.from([p.above ? 1 : 0]), i64(p.maxDelaySecs)])),
  createOfficialRule: (p: { admin: PublicKey; betVault: PublicKey; ruleHashHex: string }) => ix('create_official_rule', ruleKeys(p.admin, p.betVault), h32(p.ruleHashHex)),
  createComboRule: (p: { admin: PublicKey; betVault: PublicKey; legA: PublicKey; legB: PublicKey; ruleHashHex: string; sideA: 1 | 2; sideB: 1 | 2 }) =>
    ix('create_combo_rule', [m(p.admin, true, true), m(configPda(), false, false), m(p.betVault, false, false), m(p.legA, false, false), m(p.legB, false, false), m(resolverPda(), false, false), m(rulePda(p.betVault), false, true), m(SystemProgram.programId, false, false)],
      Buffer.concat([h32(p.ruleHashHex), Buffer.from([p.sideA, p.sideB])])),
  resolvePrice: (p: { betVault: PublicKey; market: PublicKey; priceAccount: PublicKey }) =>
    ix('resolve_price', [m(rulePda(p.betVault), false, true), m(p.betVault, false, false), m(p.market, false, true), m(p.priceAccount, false, false), m(resolverPda(), false, false), m(PM_AMM_ID, false, false)]),
  resolveOfficial: (p: { attester: PublicKey; betVault: PublicKey; market: PublicKey; side: 1 | 2; evidenceHashHex: string }) =>
    ix('resolve_official', [m(p.attester, true, false), m(configPda(), false, false), m(rulePda(p.betVault), false, true), m(p.betVault, false, false), m(p.market, false, true), m(resolverPda(), false, false), m(PM_AMM_ID, false, false)],
      Buffer.concat([Buffer.from([p.side]), h32(p.evidenceHashHex)])),
  resolveCombo: (p: { betVault: PublicKey; market: PublicKey; legA: PublicKey; legB: PublicKey }) =>
    ix('resolve_combo', [m(rulePda(p.betVault), false, true), m(p.betVault, false, false), m(p.market, false, true), m(p.legA, false, false), m(p.legB, false, false), m(resolverPda(), false, false), m(PM_AMM_ID, false, false)]),
};

export type RuleAccount = { betVault: string; kind: number; ruleHash: string; resolved: boolean; outcome: number; evidenceHash: string; observedPrice: bigint; observedTime: number; strike: bigint; expo: number };
export function decodeRule(data: Buffer): RuleAccount | null {
  if (data.length < 8 || !data.subarray(0, 8).equals(disc('account', 'Rule'))) return null;
  let o = 8;
  const P = () => { const v = new PublicKey(data.subarray(o, o + 32)).toBase58(); o += 32; return v; };
  const B = () => { const v = data.subarray(o, o + 32).toString('hex'); o += 32; return v; };
  const I64 = () => { const v = data.readBigInt64LE(o); o += 8; return v; };
  const I32 = () => { const v = data.readInt32LE(o); o += 4; return v; };
  const U8 = () => data[o++];
  const betVault = P(), kind = U8(), ruleHash = B(); I64(); P(); B(); const strike = I64(), expo = I32(); U8(); I64(); P(); P(); U8(); U8();
  const resolved = U8() === 1, outcome = U8(), evidenceHash = B(), observedPrice = I64(), observedTime = Number(I64());
  return { betVault, kind, ruleHash, resolved, outcome, evidenceHash, observedPrice, observedTime, strike, expo };
}

/** Pyth PriceUpdateV2 (pyth_solana_receiver_sdk::price_update) — read-only, for showing live prices and strikes. */
export function decodePriceUpdate(d: Buffer) {
  if (d.length < 8 + 32 + 1 || !d.subarray(0, 8).equals(disc('account', 'PriceUpdateV2'))) return null;
  let o = 40; const full = d[o] === 1; o += full ? 1 : 2;
  const feedId = d.subarray(o, o + 32).toString('hex'); o += 32;
  const price = d.readBigInt64LE(o); o += 8; const conf = d.readBigUInt64LE(o); o += 8; const expo = d.readInt32LE(o); o += 4; const publishTime = Number(d.readBigInt64LE(o));
  return { full, feedId, price, conf, expo, publishTime };
}
