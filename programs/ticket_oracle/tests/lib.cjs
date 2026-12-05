// Shared helpers for ticket_oracle: instruction encoding (Anchor: sha256("global:<name>")[..8] + borsh args), PDAs, account decoding.
const crypto = require('crypto');
const { PublicKey, TransactionInstruction, SystemProgram } = require('@solana/web3.js');

const TICKET_PROGRAM_ID = new PublicKey(process.env.TICKET_PROGRAM_ID || '4hLmjUjqi3izKTsWrgh4zML5KdRcrWQRpnxNn8YXuBDS');
const PM_AMM_ID = new PublicKey('GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y');
const PYTH_RECEIVER = new PublicKey('rec5EKMGg6MxZYaMdyBfgwp4d5rB9T1VQH5pJv5LtFJ');
const PYTH_PUSH_ORACLE = new PublicKey('pythWSnswVUd12oZpeFP8e9CVaEqJg25g1Vtc2biRsT');
const SOL_FEED_ID = 'ef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d';

const disc = (ns, name) => crypto.createHash('sha256').update(`${ns}:${name}`).digest().subarray(0, 8);
const sha256 = (s) => crypto.createHash('sha256').update(s).digest();

const configPda = () => PublicKey.findProgramAddressSync([Buffer.from('config')], TICKET_PROGRAM_ID)[0];
const resolverPda = () => PublicKey.findProgramAddressSync([Buffer.from('resolver')], TICKET_PROGRAM_ID)[0];
const rulePda = (betVault) => PublicKey.findProgramAddressSync([Buffer.from('rule'), new PublicKey(betVault).toBuffer()], TICKET_PROGRAM_ID)[0];
const pushFeedPda = (feedIdHex, shard = 0) => {
  const s = Buffer.alloc(2); s.writeUInt16LE(shard);
  return PublicKey.findProgramAddressSync([s, Buffer.from(feedIdHex, 'hex')], PYTH_PUSH_ORACLE)[0];
};

const i64 = (v) => { const b = Buffer.alloc(8); b.writeBigInt64LE(BigInt(v)); return b; };
const i32 = (v) => { const b = Buffer.alloc(4); b.writeInt32LE(v); return b; };
const u8 = (v) => Buffer.from([v]);
const bool = (v) => Buffer.from([v ? 1 : 0]);
const pk = (k) => new PublicKey(k).toBuffer();
const bytes32 = (b) => { const x = Buffer.from(b); if (x.length !== 32) throw new Error('need 32 bytes'); return x; };

const m = (pubkey, isSigner, isWritable) => ({ pubkey: new PublicKey(pubkey), isSigner, isWritable });
const ix = (name, keys, data = Buffer.alloc(0)) => new TransactionInstruction({ programId: TICKET_PROGRAM_ID, keys, data: Buffer.concat([disc('global', name), data]) });

const ixs = {
  initConfig: ({ admin, attester }) => ix('init_config', [m(admin, true, true), m(configPda(), false, true), m(SystemProgram.programId, false, false)], pk(attester)),
  setAttester: ({ admin, attester }) => ix('set_attester', [m(admin, true, false), m(configPda(), false, true)], pk(attester)),
  createPriceRule: ({ admin, betVault, ruleHash, priceAccount, feedId, strike, expo, above, maxDelaySecs }) =>
    ix('create_price_rule', [m(admin, true, true), m(configPda(), false, false), m(betVault, false, false), m(resolverPda(), false, false), m(rulePda(betVault), false, true), m(SystemProgram.programId, false, false)],
      Buffer.concat([bytes32(ruleHash), pk(priceAccount), bytes32(Buffer.from(feedId, 'hex')), i64(strike), i32(expo), bool(above), i64(maxDelaySecs)])),
  createOfficialRule: ({ admin, betVault, ruleHash }) =>
    ix('create_official_rule', [m(admin, true, true), m(configPda(), false, false), m(betVault, false, false), m(resolverPda(), false, false), m(rulePda(betVault), false, true), m(SystemProgram.programId, false, false)], bytes32(ruleHash)),
  createComboRule: ({ admin, betVault, legA, legB, ruleHash, sideA, sideB }) =>
    ix('create_combo_rule', [m(admin, true, true), m(configPda(), false, false), m(betVault, false, false), m(legA, false, false), m(legB, false, false), m(resolverPda(), false, false), m(rulePda(betVault), false, true), m(SystemProgram.programId, false, false)],
      Buffer.concat([bytes32(ruleHash), u8(sideA), u8(sideB)])),
  resolvePrice: ({ betVault, market, priceAccount }) =>
    ix('resolve_price', [m(rulePda(betVault), false, true), m(betVault, false, false), m(market, false, true), m(priceAccount, false, false), m(resolverPda(), false, false), m(PM_AMM_ID, false, false)]),
  resolveOfficial: ({ attester, betVault, market, side, evidenceHash }) =>
    ix('resolve_official', [m(attester, true, false), m(configPda(), false, false), m(rulePda(betVault), false, true), m(betVault, false, false), m(market, false, true), m(resolverPda(), false, false), m(PM_AMM_ID, false, false)],
      Buffer.concat([u8(side), bytes32(evidenceHash)])),
  resolveCombo: ({ betVault, market, legA, legB }) =>
    ix('resolve_combo', [m(rulePda(betVault), false, true), m(betVault, false, false), m(market, false, true), m(legA, false, false), m(legB, false, false), m(resolverPda(), false, false), m(PM_AMM_ID, false, false)]),
};

// Rule account decoder (borsh-packed, matches programs/ticket_oracle/src/lib.rs `Rule`).
function decodeRule(data) {
  if (!data || !Buffer.from(data.subarray(0, 8)).equals(disc('account', 'Rule'))) return null;
  let o = 8; const d = Buffer.from(data);
  const P = () => { const v = new PublicKey(d.subarray(o, o + 32)); o += 32; return v.toBase58(); };
  const B32 = () => { const v = d.subarray(o, o + 32).toString('hex'); o += 32; return v; };
  const I64 = () => { const v = d.readBigInt64LE(o); o += 8; return v; };
  const I32 = () => { const v = d.readInt32LE(o); o += 4; return v; };
  const U8 = () => d[o++];
  return {
    betVault: P(), kind: U8(), ruleHash: B32(), createdAt: Number(I64()),
    priceAccount: P(), feedId: B32(), strike: I64(), expo: I32(), above: U8() === 1, maxDelaySecs: Number(I64()),
    legA: P(), legB: P(), sideA: U8(), sideB: U8(),
    resolved: U8() === 1, outcome: U8(), evidenceHash: B32(), observedPrice: I64(), observedTime: Number(I64()), resolvedAt: Number(I64()), bump: U8(),
  };
}

// Builds PriceUpdateV2 bytes (layout from pyth_solana_receiver_sdk::price_update) for local tests only.
function priceUpdateBytes({ feedId, price, conf = 1000n, expo = -8, publishTime, full = true }) {
  const parts = [disc('account', 'PriceUpdateV2'), Buffer.alloc(32, 7), full ? Buffer.from([1]) : Buffer.from([0, 3]),
    Buffer.from(feedId, 'hex'), i64(price), i64(conf), i32(expo), i64(publishTime), i64(publishTime - 1), i64(price), i64(conf), i64(1)];
  return Buffer.concat(parts);
}

module.exports = { TICKET_PROGRAM_ID, PM_AMM_ID, PYTH_RECEIVER, SOL_FEED_ID, disc, sha256, configPda, resolverPda, rulePda, pushFeedPda, ixs, decodeRule, priceUpdateBytes };
