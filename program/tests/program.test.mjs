// Adversarial tests for the Fair Call program against a local validator.
// Usage: solana-test-validator, deploy program/target/deploy/fair_call.so, then
//   TREASURY=../.fc-secrets/treasury.json MINT_KEYPAIR=../.fc-secrets/mint.json node program/tests/program.test.mjs
// The treasury must be the mint authority of the practice token and hold SOL.
import { Connection, Keypair, PublicKey, SystemProgram, Transaction, TransactionInstruction, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync, createAssociatedTokenAccountIdempotentInstruction, createMintToInstruction, getAccount } from '@solana/spl-token';
import { createHash } from 'node:crypto';
import fs from 'node:fs';

const RPC = process.env.RPC || 'http://127.0.0.1:8899';
const PROGRAM = new PublicKey(process.env.PROGRAM_ID || '9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo');
const kp = (p) => Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(p, 'utf8'))));
const T = kp(process.env.TREASURY), MINT = kp(process.env.MINT_KEYPAIR).publicKey;
const c = new Connection(RPC, 'confirmed');
const disc = (n) => createHash('sha256').update(n).digest().subarray(0, 8);
const u64 = (n) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(n)); return b; };
const i64 = (n) => { const b = Buffer.alloc(8); b.writeBigInt64LE(BigInt(n)); return b; };
const h32 = (s) => createHash('sha256').update(s).digest();
const A = (pubkey, s = false, w = false) => ({ pubkey, isSigner: s, isWritable: w });
const marketPda = (id) => PublicKey.findProgramAddressSync([Buffer.from('market'), u64(id)], PROGRAM)[0];
const vaultPda = (m) => PublicKey.findProgramAddressSync([Buffer.from('vault'), m.toBuffer()], PROGRAM)[0];
const posPda = (m, o) => PublicKey.findProgramAddressSync([Buffer.from('pos'), m.toBuffer(), o.toBuffer()], PROGRAM)[0];
const ata = (o) => getAssociatedTokenAddressSync(MINT, o, true);
const ERR = { NotOpen: 6000, DeadlinePassed: 6001, TooEarly: 6002, ZeroAmount: 6003, BadSide: 6004, Overflow: 6005, NotSettled: 6006, AlreadyClaimed: 6007, NothingToClaim: 6008 };

async function send(ixs, signers) {
  const tx = new Transaction().add(...ixs);
  tx.feePayer = T.publicKey;
  const { blockhash, lastValidBlockHeight } = await c.getLatestBlockhash();
  tx.recentBlockhash = blockhash;
  const all = [T, ...signers].filter((k, i, a) => a.findIndex((x) => x.publicKey.equals(k.publicKey)) === i);
  tx.sign(...all);
  const sig = await c.sendRawTransaction(tx.serialize(), { skipPreflight: false });
  const r = await c.confirmTransaction({ signature: sig, blockhash, lastValidBlockHeight }, 'confirmed');
  if (r.value.err) throw new Error(JSON.stringify(r.value.err));
  return sig;
}
const create = (auth, id, deadline) => new TransactionInstruction({ programId: PROGRAM, keys: [A(auth.publicKey, true), A(T.publicKey, true, true), A(MINT), A(marketPda(id), false, true), A(vaultPda(marketPda(id)), false, true), A(SystemProgram.programId), A(TOKEN_PROGRAM_ID)], data: Buffer.concat([disc('global:create_market'), u64(id), h32('rules ' + id), i64(deadline)]) });
const bet = (owner, m, side, amt, { token = ata(owner.publicKey), vault = vaultPda(m) } = {}) => new TransactionInstruction({ programId: PROGRAM, keys: [A(owner.publicKey, true), A(T.publicKey, true, true), A(m, false, true), A(vault, false, true), A(token, false, true), A(posPda(m, owner.publicKey), false, true), A(SystemProgram.programId), A(TOKEN_PROGRAM_ID)], data: Buffer.concat([disc('global:bet'), Buffer.from([side]), u64(amt)]) });
const settle = (auth, m, outcome, agree = 3) => new TransactionInstruction({ programId: PROGRAM, keys: [A(auth.publicKey, true), A(m, false, true)], data: Buffer.concat([disc('global:settle'), Buffer.from([outcome, agree]), h32('ev'), h32('votes')]) });
const claim = (owner, m, { position = posPda(m, owner.publicKey), token = ata(owner.publicKey), vault = vaultPda(m) } = {}) => new TransactionInstruction({ programId: PROGRAM, keys: [A(owner.publicKey, true), A(m), A(vault, false, true), A(token, false, true), A(position, false, true), A(TOKEN_PROGRAM_ID)], data: disc('global:claim') });
const bal = async (o) => (await getAccount(c, ata(o))).amount;
async function now() { const s = await c.getSlot(); return (await c.getBlockTime(s)) ?? Math.floor(Date.now() / 1000); }
async function waitUntil(ts) { while ((await now()) <= ts) await new Promise((r) => setTimeout(r, 1000)); }

let pass = 0, fail = 0;
async function expectOk(name, fn) { try { await fn(); console.log('PASS ', name); pass++; } catch (e) { console.log('FAIL ', name, String(e).slice(0, 200)); fail++; } }
async function expectErr(name, fn, code) {
  try { await fn(); console.log('FAIL ', name, '(it went through)'); fail++; }
  catch (e) {
    const logs = (e.logs || e.transactionLogs || []).join(' ') + ' ' + String(e.message || e);
    const okCode = code === undefined || logs.includes(`Error Number: ${code}`) || logs.includes(`0x${code.toString(16)}`);
    console.log(okCode ? 'PASS ' : 'FAIL ', name, okCode ? '' : logs.slice(-300)); okCode ? pass++ : fail++;
  }
}

const R = Keypair.generate(), U1 = Keypair.generate(), U2 = Keypair.generate(), X = Keypair.generate();
await send([SystemProgram.transfer({ fromPubkey: T.publicKey, toPubkey: R.publicKey, lamports: 0.05 * LAMPORTS_PER_SOL })], []);
for (const u of [U1, U2, X]) await send([createAssociatedTokenAccountIdempotentInstruction(T.publicKey, ata(u.publicKey), u.publicKey, MINT), createMintToInstruction(MINT, ata(u.publicKey), T.publicKey, 100_000_000n)], []);

const id = BigInt(Date.now()), m = marketPda(id);
const t0 = await now();
await expectErr('create with a deadline in the past', () => send([create(R, id + 1n, t0 - 5)], [R]), ERR.DeadlinePassed);
await expectErr('create with a deadline over a year away', () => send([create(R, id + 2n, t0 + 400 * 86400)], [R]), 6009);
await expectOk('create market', () => send([create(R, id, t0 + 12)], [R]));
await expectErr('create the same market id twice', () => send([create(R, id, t0 + 12)], [R]));
await expectErr('bet on an invalid side', () => send([bet(U1, m, 3, 1_000_000)], [U1]), ERR.BadSide);
await expectErr('bet zero', () => send([bet(U1, m, 1, 0)], [U1]), ERR.ZeroAmount);
await expectErr('bet from someone else\'s token account', () => send([bet(U2, m, 1, 1_000_000, { token: ata(U1.publicKey) })], [U2]));
await expectErr('bet into a fake vault', () => send([bet(U1, m, 1, 1_000_000, { vault: ata(X.publicKey) })], [U1]));
await expectErr('bet more than the balance', () => send([bet(U1, m, 1, 500_000_000)], [U1]));
await expectOk('U1 bets 10 on Yes', () => send([bet(U1, m, 1, 10_000_000)], [U1]));
await expectOk('U1 adds 5 more on Yes', () => send([bet(U1, m, 1, 5_000_000)], [U1]));
await expectOk('U2 bets 5 on No', () => send([bet(U2, m, 2, 5_000_000)], [U2]));
await expectErr('a stranger settles', () => send([settle(X, m, 1)], [X]));
await expectErr('referee settles before the deadline', () => send([settle(R, m, 1)], [R]), ERR.TooEarly);
await expectErr('claim before the verdict', () => send([claim(U1, m)], [U1]), ERR.NotSettled);
await waitUntil(t0 + 12);
await expectErr('bet after the deadline', () => send([bet(U2, m, 2, 1_000_000)], [U2]), ERR.DeadlinePassed);
await expectErr('settle with an invalid outcome', () => send([settle(R, m, 7)], [R]), ERR.BadSide);
await expectErr('settle with agree above 3', () => send([settle(R, m, 1, 4)], [R]), ERR.BadSide);
await expectOk('referee settles Yes', () => send([settle(R, m, 1)], [R]));
await expectErr('settle twice', () => send([settle(R, m, 2)], [R]), ERR.NotOpen);
await expectErr('loser claims', () => send([claim(U2, m)], [U2]), ERR.NothingToClaim);
await expectErr('U2 claims with U1\'s position', () => send([claim(U2, m, { position: posPda(m, U1.publicKey), token: ata(U2.publicKey) })], [U2]));
await expectErr('winner claims into someone else\'s token account', () => send([claim(U1, m, { token: ata(U2.publicKey) })], [U1]));
const before = await bal(U1.publicKey);
await expectOk('winner claims', () => send([claim(U1, m)], [U1]));
const got = (await bal(U1.publicKey)) - before;
await expectOk(`winner gets the whole pot of 20 (got ${Number(got) / 1e6})`, async () => { if (got !== 20_000_000n) throw new Error('wrong payout'); });
await expectErr('winner claims twice', () => send([claim(U1, m)], [U1]), ERR.AlreadyClaimed);
await expectOk('vault is empty after the only winner claims', async () => { const v = await getAccount(c, vaultPda(m)); if (v.amount !== 0n) throw new Error('vault has ' + v.amount); });

// Nobody on the winning side turns into a refund.
const id2 = id + 7n, m2 = marketPda(id2), t1 = await now();
await expectOk('second market', () => send([create(R, id2, t1 + 8)], [R]));
await expectOk('U1 bets 4 on Yes only', () => send([bet(U1, m2, 1, 4_000_000)], [U1]));
await waitUntil(t1 + 8);
await expectOk('referee says No, but nobody backed No', () => send([settle(R, m2, 2)], [R]));
const st = (await c.getAccountInfo(m2)).data;
await expectOk('market becomes a refund on its own', async () => { const status = st[8 + 8 + 32 * 4 + 8 + 8 + 8 + 8]; if (status !== 3) throw new Error('status ' + status); });
const b2 = await bal(U1.publicKey);
await expectOk('refund pays the stake back', () => send([claim(U1, m2)], [U1]));
await expectOk('refund amount is exactly the stake', async () => { const d = (await bal(U1.publicKey)) - b2; if (d !== 4_000_000n) throw new Error('got ' + d); });

// Explicit refund with both sides.
const id3 = id + 9n, m3 = marketPda(id3), t2 = await now();
await expectOk('third market', () => send([create(R, id3, t2 + 8)], [R]));
await expectOk('bets on both sides', () => send([bet(U1, m3, 1, 3_000_000), bet(U2, m3, 2, 2_000_000)], [U1, U2]));
await waitUntil(t2 + 8);
await expectOk('referee refunds (no agreement)', () => send([settle(R, m3, 3, 1)], [R]));
const [a1, a2] = [await bal(U1.publicKey), await bal(U2.publicKey)];
await expectOk('both claim refunds', () => send([claim(U1, m3), claim(U2, m3)], [U1, U2]));
await expectOk('each got exactly their stake', async () => { const d1 = (await bal(U1.publicKey)) - a1, d2 = (await bal(U2.publicKey)) - a2; if (d1 !== 3_000_000n || d2 !== 2_000_000n) throw new Error(`${d1} ${d2}`); });

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
