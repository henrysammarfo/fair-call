// End-to-end on a local validator running the REAL pm-AMM binary dumped from devnet
// (GV1F...N16y) plus our ticket_oracle build. Pyth PriceUpdateV2 accounts are preloaded
// (owned by the real receiver id) so every price path, including the failures, is exercised.
// Run: node --test localnet.test.cjs   (takes ~16 minutes: pm-AMM needs >= 300 s markets and void grace)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { Connection, Keypair, PublicKey, Transaction, sendAndConfirmTransaction, LAMPORTS_PER_SOL, ComputeBudgetProgram } = require('@solana/web3.js');
const { createMint, getOrCreateAssociatedTokenAccount, mintTo, getAccount } = require('@solana/spl-token');
const { AnchorProvider, Wallet } = require('@anchor-lang/core');
const { PmAmmClient } = require('@pm-amm/sdk');
const L = require('./lib.cjs');

const RPC_PORT = 8939;
const RPC = `http://127.0.0.1:${RPC_PORT}`;
const BINS = process.env.BINS || '/workspace/ticket-build/bins';
const SO = path.resolve(__dirname, '../target/deploy/ticket_oracle.so');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => Math.floor(Date.now() / 1000);

const T0 = now();
const E = T0 + 560;          // common market end for the leg vaults
const EC = E + 60;           // combo vault end (>= legs)
const STRIKE = 5_600_000_000n; // $56.00 at expo -8

const priceAccounts = {
  yes: { kp: Keypair.generate(), price: 6_000_000_000n, t: E + 5 },
  no: { kp: Keypair.generate(), price: 5_000_000_000n, t: E + 5 },
  partial: { kp: Keypair.generate(), price: 6_000_000_000n, t: E + 5, full: false },
  late: { kp: Keypair.generate(), price: 6_000_000_000n, t: E + 200 },
  early: { kp: Keypair.generate(), price: 6_000_000_000n, t: E - 30 },
  wrongfeed: { kp: Keypair.generate(), price: 6_000_000_000n, t: E + 5, feed: '8902172deb18026d0f84cd34d6f1d30a70708b83d05495aff40938b092bec450' },
  fakeowner: { kp: Keypair.generate(), price: 6_000_000_000n, t: E + 5, owner: '11111111111111111111111111111111' },
  expo: { kp: Keypair.generate(), price: 60_000_000n, t: E + 5, expo: -6 },
};

let validator;
const results = [];
const near = (got, want) => got <= want && want - got <= 5n; // pm-AMM floors fixed-point LP maths; at most a few micro-units of dust stay in the vault
function record(name, ok, detail = '') { results.push({ name, ok, detail }); }

async function startValidator() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ticket-ledger-'));
  const accDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ticket-accts-'));
  const args = ['--reset', '--ledger', dir, '--rpc-port', String(RPC_PORT), '--faucet-port', '9939', '--gossip-port', '8938', '--dynamic-port-range', '9940-9990',
    '--bpf-program', L.PM_AMM_ID.toBase58(), `${BINS}/pm_amm.so`,
    '--bpf-program', 'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s', `${BINS}/mpl_token_metadata.so`,
    '--bpf-program', L.TICKET_PROGRAM_ID.toBase58(), SO];
  for (const [name, a] of Object.entries(priceAccounts)) {
    const data = L.priceUpdateBytes({ feedId: a.feed || L.SOL_FEED_ID, price: a.price, expo: a.expo ?? -8, publishTime: a.t, full: a.full !== false });
    const file = path.join(accDir, `pyth-${name}.json`);
    fs.writeFileSync(file, JSON.stringify({ pubkey: a.kp.publicKey.toBase58(), account: { lamports: 2_000_000, data: [data.toString('base64'), 'base64'], owner: a.owner || L.PYTH_RECEIVER.toBase58(), executable: false, rentEpoch: 0, space: data.length } }));
    args.push('--account', a.kp.publicKey.toBase58(), file);
  }
  const vlog = fs.openSync(path.join(__dirname, 'validator.log'), 'w'); validator = spawn('solana-test-validator', args, { stdio: ['ignore', vlog, vlog] });
  const c = new Connection(RPC, 'confirmed');
  for (let i = 0; i < 60; i++) { try { await c.getLatestBlockhash(); return c; } catch { await sleep(1000); } }
  throw new Error('validator did not start');
}

async function errCode(p) {
  try { await p; return 'OK'; } catch (e) {
    const logs = (e.logs || e.transactionLogs || []).join('\n') + ' ' + String(e.message || e);
    const m = logs.match(/Error Code: (\w+)/); return m ? m[1] : logs.slice(0, 300);
  }
}

test('ticket_oracle on local validator with the real pm-AMM binary', { timeout: 40 * 60 * 1000 }, async (t) => {
  const c = await startValidator();
  t.after(() => { validator?.kill('SIGINT'); fs.writeFileSync(path.join(__dirname, 'localnet-results.json'), JSON.stringify({ ranAt: new Date().toISOString(), results }, null, 2)); });
  const admin = Keypair.generate(), attester = Keypair.generate(), alice = Keypair.generate(), bob = Keypair.generate(), mallory = Keypair.generate();
  for (const k of [admin, attester, alice, bob, mallory]) await c.confirmTransaction(await c.requestAirdrop(k.publicKey, 20 * LAMPORTS_PER_SOL), 'confirmed');
  const mint = await createMint(c, admin, admin.publicKey, null, 6);
  for (const k of [admin, alice, bob, mallory]) { const a = await getOrCreateAssociatedTokenAccount(c, admin, mint, k.publicKey); await mintTo(c, admin, mint, a.address, admin, 1_000_000_000n); }
  const client = (kp) => PmAmmClient.fromProvider(new AnchorProvider(c, new Wallet(kp), { commitment: 'confirmed' }), L.PM_AMM_ID, mint);
  const A = client(admin), Al = client(alice), Bo = client(bob);
  const send = (signers, ...ix) => sendAndConfirmTransaction(c, new Transaction().add(ComputeBudgetProgram.setComputeUnitLimit({ units: 400_000 }), ...ix), signers, { commitment: 'confirmed' });
  const chainNow = async () => (await c.getBlockTime(await c.getSlot('confirmed'))) ?? now();
  const resolver = L.resolverPda();

  // config
  assert.equal(await errCode(send([admin], L.ixs.initConfig({ admin: admin.publicKey, attester: attester.publicKey }))), 'OK');
  const reinit = await errCode(send([admin], L.ixs.initConfig({ admin: admin.publicKey, attester: attester.publicKey })));
  record('init_config cannot run twice', reinit !== 'OK', reinit.slice(0, 80)); assert.notEqual(reinit, 'OK');
  const rotate = await errCode(send([mallory], L.ixs.setAttester({ admin: mallory.publicKey, attester: mallory.publicKey })));
  record('set_attester by non-admin rejected', rotate === 'Unauthorized', rotate); assert.equal(rotate, 'Unauthorized');

  async function vault(name, endTs, { ourResolver = true, grace = 300 } = {}) {
    const cn = await chainNow();
    const commit = 60;
    const r = await A.send.createBetVault({ name, commitDurationSecs: commit, marketDurationSecs: endTs - cn - commit, minTotal: 1, lpBps: 5000, resolver: ourResolver ? resolver : admin.publicKey, voidGraceSecs: grace });
    return new PublicKey(r.betVaultPda);
  }
  const H = (s) => L.sha256(s);
  const priceRule = (v, acct, above = true, delay = 60) => L.ixs.createPriceRule({ admin: admin.publicKey, betVault: v, ruleHash: H(`SOL above 56 ${v}`), priceAccount: acct, feedId: L.SOL_FEED_ID, strike: STRIKE, expo: -8, above, maxDelaySecs: delay });

  // vaults
  const V = {};
  for (const k of ['yes', 'no', 'partial', 'late', 'early', 'wrongfeed', 'fakeowner', 'expo']) V[k] = await vault(`T ${k}`, E);
  V.official = await vault('T official', E);
  V.voidleg = await vault('T voidleg', E);
  V.comboYes = await vault('T comboYes', EC);
  V.comboNo = await vault('T comboNo', EC);
  V.comboVoid = await vault('T comboVoid', EC);
  V.notours = await vault('T notours', E, { ourResolver: false });
  V.staked = await vault('T staked', E);
  V.shortCombo = await vault('T shortCombo', E);

  // rule creation guards
  let r = await errCode(send([mallory], L.ixs.createOfficialRule({ admin: mallory.publicKey, betVault: V.official, ruleHash: H('x') })));
  record('create rule by non-admin rejected', r === 'Unauthorized', r); assert.equal(r, 'Unauthorized');
  r = await errCode(send([admin], L.ixs.createOfficialRule({ admin: admin.publicKey, betVault: V.notours, ruleHash: H('x') })));
  record('rule on a vault with another resolver rejected', r === 'VaultNotOurs', r); assert.equal(r, 'VaultNotOurs');
  await Al.send.betCommit(V.staked, 'yes', 1);
  r = await errCode(send([admin], L.ixs.createOfficialRule({ admin: admin.publicKey, betVault: V.staked, ruleHash: H('x') })));
  record('rule after first stake rejected (rules lock before money)', r === 'VaultHasStakes', r); assert.equal(r, 'VaultHasStakes');
  r = await errCode(send([admin], priceRule(V.yes, priceAccounts.yes.kp.publicKey, true, 5)));
  record('price delay below 10 s rejected', r === 'BadDelay', r); assert.equal(r, 'BadDelay');

  for (const k of Object.keys(priceAccounts)) assert.equal(await errCode(send([admin], priceRule(V[k], priceAccounts[k].kp.publicKey, true))), 'OK', `rule ${k}`);
  assert.equal(await errCode(send([admin], L.ixs.createOfficialRule({ admin: admin.publicKey, betVault: V.official, ruleHash: H('FOMC cut') }))), 'OK');
  assert.equal(await errCode(send([admin], L.ixs.createOfficialRule({ admin: admin.publicKey, betVault: V.voidleg, ruleHash: H('never resolved') }))), 'OK');
  r = await errCode(send([admin], L.ixs.createComboRule({ admin: admin.publicKey, betVault: V.yes, legA: V.no, legB: V.official, ruleHash: H('c'), sideA: 1, sideB: 1 })));
  record('combo rule on an already-ruled vault rejected', r !== 'OK', r.slice(0, 80)); assert.notEqual(r, 'OK');
  r = await errCode(send([admin], L.ixs.createComboRule({ admin: admin.publicKey, betVault: V.comboYes, legA: V.yes, legB: V.yes, ruleHash: H('c'), sideA: 1, sideB: 1 })));
  record('combo with the same leg twice rejected', r === 'SameLeg', r); assert.equal(r, 'SameLeg');
  r = await errCode(send([admin], L.ixs.createComboRule({ admin: admin.publicKey, betVault: V.shortCombo, legA: V.yes, legB: V.comboYes, ruleHash: H('c'), sideA: 1, sideB: 1 })));
  record('combo ending before a leg rejected', r === 'ComboEndsTooEarly', r); assert.equal(r, 'ComboEndsTooEarly');
  r = await errCode(send([admin], L.ixs.createComboRule({ admin: admin.publicKey, betVault: V.comboYes, legA: V.yes, legB: V.official, ruleHash: H('c'), sideA: 3, sideB: 1 })));
  record('combo side outside 1..2 rejected', r === 'BadSide', r); assert.equal(r, 'BadSide');
  assert.equal(await errCode(send([admin], L.ixs.createComboRule({ admin: admin.publicKey, betVault: V.comboYes, legA: V.yes, legB: V.official, ruleHash: H('SOL>56 and FOMC cut'), sideA: 1, sideB: 1 }))), 'OK');
  assert.equal(await errCode(send([admin], L.ixs.createComboRule({ admin: admin.publicKey, betVault: V.comboNo, legA: V.yes, legB: V.no, ruleHash: H('both above'), sideA: 1, sideB: 1 }))), 'OK');
  assert.equal(await errCode(send([admin], L.ixs.createComboRule({ admin: admin.publicKey, betVault: V.comboVoid, legA: V.yes, legB: V.voidleg, ruleHash: H('with void leg'), sideA: 1, sideB: 1 }))), 'OK');

  // stakes: Alice 2 on YES, Bob 1 on NO in every live vault
  const live = ['yes', 'no', 'partial', 'late', 'early', 'wrongfeed', 'fakeowner', 'expo', 'official', 'voidleg', 'comboYes', 'comboNo', 'comboVoid'];
  for (const k of live) { await Al.send.betCommit(V[k], 'yes', 2); await Bo.send.betCommit(V[k], 'no', 1); }
  const ruleAcct = L.rulePda(V.yes); const ri = L.decodeRule((await c.getAccountInfo(ruleAcct)).data);
  record('rule account stores locked strike, feed and hash', ri.strike === STRIKE && ri.feedId === L.SOL_FEED_ID && ri.kind === 0, `strike ${ri.strike} feed ok`);

  // launch after commit window
  while ((await chainNow()) < (await A.fetchBetVault(V.comboVoid)).commitEndTs.toNumber() + 1) await sleep(3000);
  const market = {};
  for (const k of live) { const l = await A.send.launchBetVault(V[k]); market[k] = new PublicKey(l.marketPda); }

  // too early: market not expired yet
  r = await errCode(send([mallory], L.ixs.resolvePrice({ betVault: V.yes, market: market.yes, priceAccount: priceAccounts.yes.kp.publicKey })));
  record('price resolve before market end rejected', r === 'PriceTooEarly' || r === 'MarketNotExpired', r); assert.ok(r === 'PriceTooEarly' || r === 'MarketNotExpired');

  // wait for E
  while ((await chainNow()) < E + 2) await sleep(5000);

  r = await errCode(send([mallory], L.ixs.resolvePrice({ betVault: V.yes, market: market.yes, priceAccount: priceAccounts.no.kp.publicKey })));
  record('price account not locked in the rule rejected', r === 'WrongPriceAccount', r); assert.equal(r, 'WrongPriceAccount');
  const expectFail = { partial: 'NotFullyVerified', late: 'PriceTooLate', early: 'PriceTooEarly', wrongfeed: 'WrongFeed', fakeowner: 'NotPythAccount', expo: 'ExpoMismatch' };
  for (const [k, code] of Object.entries(expectFail)) {
    r = await errCode(send([mallory], L.ixs.resolvePrice({ betVault: V[k], market: market[k], priceAccount: priceAccounts[k].kp.publicKey })));
    record(`price resolve fails closed: ${k}`, r === code, r); assert.equal(r, code, k);
  }
  r = await errCode(send([mallory], L.ixs.resolvePrice({ betVault: V.official, market: market.official, priceAccount: priceAccounts.yes.kp.publicKey })));
  record('price crank on an official rule rejected', r !== 'OK', r); assert.notEqual(r, 'OK');
  r = await errCode(send([mallory], L.ixs.resolvePrice({ betVault: V.yes, market: market.no, priceAccount: priceAccounts.yes.kp.publicKey })));
  record('market from another vault rejected', r !== 'OK', r); assert.notEqual(r, 'OK');

  // happy price paths (anyone can crank: mallory pays)
  assert.equal(await errCode(send([mallory], L.ixs.resolvePrice({ betVault: V.yes, market: market.yes, priceAccount: priceAccounts.yes.kp.publicKey }))), 'OK');
  assert.equal(await errCode(send([mallory], L.ixs.resolvePrice({ betVault: V.no, market: market.no, priceAccount: priceAccounts.no.kp.publicKey }))), 'OK');
  r = await errCode(send([mallory], L.ixs.resolvePrice({ betVault: V.yes, market: market.yes, priceAccount: priceAccounts.yes.kp.publicKey })));
  record('second resolve rejected', r === 'AlreadyResolved', r); assert.equal(r, 'AlreadyResolved');
  const ry = L.decodeRule((await c.getAccountInfo(L.rulePda(V.yes))).data), rn = L.decodeRule((await c.getAccountInfo(L.rulePda(V.no))).data);
  record('price above strike settles YES (permissionless crank)', ry.outcome === 1 && ry.observedPrice === 6_000_000_000n, `outcome ${ry.outcome} price ${ry.observedPrice}`); assert.equal(ry.outcome, 1);
  record('price below strike settles NO', rn.outcome === 2, `outcome ${rn.outcome}`); assert.equal(rn.outcome, 2);

  // official lane
  r = await errCode(send([mallory], L.ixs.resolveOfficial({ attester: mallory.publicKey, betVault: V.official, market: market.official, side: 2, evidenceHash: H('fake') })));
  record('official resolve by non-attester rejected', r === 'Unauthorized', r); assert.equal(r, 'Unauthorized');
  r = await errCode(send([attester], L.ixs.resolveOfficial({ attester: attester.publicKey, betVault: V.official, market: market.official, side: 1, evidenceHash: Buffer.alloc(32) })));
  record('official resolve without evidence hash rejected', r === 'NoEvidence', r); assert.equal(r, 'NoEvidence');
  const ev = H('https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm|<page bytes>');
  assert.equal(await errCode(send([attester], L.ixs.resolveOfficial({ attester: attester.publicKey, betVault: V.official, market: market.official, side: 1, evidenceHash: ev }))), 'OK');
  const ro = L.decodeRule((await c.getAccountInfo(L.rulePda(V.official))).data);
  record('official resolve stores the evidence hash on chain', ro.evidenceHash === ev.toString('hex') && ro.outcome === 1, ro.evidenceHash.slice(0, 16)); assert.equal(ro.evidenceHash, ev.toString('hex'));

  // combo needs settled legs
  r = await errCode(send([mallory], L.ixs.resolveCombo({ betVault: V.comboYes, market: market.comboYes, legA: V.yes, legB: V.official })));
  record('combo before legs settle rejected', r === 'LegNotSettled' || r === 'MarketNotExpired', r); assert.ok(r === 'LegNotSettled' || r === 'MarketNotExpired');
  for (const k of ['yes', 'no', 'official']) await A.send.settleBetVault(V[k]);
  while ((await chainNow()) < EC + 2) await sleep(5000);
  r = await errCode(send([mallory], L.ixs.resolveCombo({ betVault: V.comboYes, market: market.comboYes, legA: V.official, legB: V.yes })));
  record('combo legs passed in the wrong order rejected', r === 'WrongLeg', r); assert.equal(r, 'WrongLeg');
  assert.equal(await errCode(send([mallory], L.ixs.resolveCombo({ betVault: V.comboYes, market: market.comboYes, legA: V.yes, legB: V.official }))), 'OK');
  assert.equal(await errCode(send([mallory], L.ixs.resolveCombo({ betVault: V.comboNo, market: market.comboNo, legA: V.yes, legB: V.no }))), 'OK');
  const cy = L.decodeRule((await c.getAccountInfo(L.rulePda(V.comboYes))).data), cno = L.decodeRule((await c.getAccountInfo(L.rulePda(V.comboNo))).data);
  record('combo: both legs hit -> YES', cy.outcome === 1, `${cy.outcome}`); assert.equal(cy.outcome, 1);
  record('combo: one leg misses -> NO', cno.outcome === 2, `${cno.outcome}`); assert.equal(cno.outcome, 2);

  // money: settle + claim on the YES price vault and the YES combo
  const bal = async (k) => (await getAccount(c, (await getOrCreateAssociatedTokenAccount(c, admin, mint, k.publicKey)).address)).amount;
  const a0 = await bal(alice); await Al.send.claimBet(V.yes); const a1 = await bal(alice);
  record('winner claims the whole pot (2 + 1 stake, no trades), less <=5 micro rounding', near(a1 - a0, 3_000_000n), `${a1 - a0} micro`); assert.ok(near(a1 - a0, 3_000_000n));
  const b0 = await bal(bob); const bc = await errCode(Bo.send.claimBet(V.yes)); const b1 = await bal(bob);
  record('loser gets nothing', b1 === b0, `claim: ${bc.slice(0, 40)}`); assert.equal(b1, b0);
  await A.send.settleBetVault(V.comboYes); const a2 = await bal(alice); await Al.send.claimBet(V.comboYes); const a3 = await bal(alice);
  record('combo winner claims the combo pot, less <=5 micro rounding', near(a3 - a2, 3_000_000n), `${a3 - a2} micro`); assert.ok(near(a3 - a2, 3_000_000n));

  // void path: voidleg never resolved -> voided after grace -> combo cannot resolve -> combo voids -> full refunds
  while ((await chainNow()) < E + 300 + 3) await sleep(5000);
  await A.send.voidBetVault(V.voidleg);
  r = await errCode(send([mallory], L.ixs.resolveCombo({ betVault: V.comboVoid, market: market.comboVoid, legA: V.yes, legB: V.voidleg })));
  record('combo with a voided leg refuses to resolve', r === 'LegVoided', r); assert.equal(r, 'LegVoided');
  while ((await chainNow()) < EC + 300 + 3) await sleep(5000);
  await A.send.voidBetVault(V.comboVoid);
  const a4 = await bal(alice), b4 = await bal(bob); await Al.send.claimBet(V.comboVoid); await Bo.send.claimBet(V.comboVoid);
  const a5 = await bal(alice), b5 = await bal(bob);
  record('voided combo refunds every stake in full', near(a5 - a4, 2_000_000n) && near(b5 - b4, 1_000_000n), `alice +${a5 - a4} bob +${b5 - b4} micro`); assert.ok(near(a5 - a4, 2_000_000n) && near(b5 - b4, 1_000_000n));
  // stale price vaults also void (no guessing)
  await A.send.voidBetVault(V.late); const a6 = await bal(alice); await Al.send.claimBet(V.late); const a7 = await bal(alice);
  record('a price ticket with no valid price voids and refunds', near(a7 - a6, 2_000_000n), `+${a7 - a6} micro`); assert.ok(near(a7 - a6, 2_000_000n));
  console.table(results.map((x) => ({ check: x.name, pass: x.ok ? 'PASS' : 'FAIL', detail: x.detail })));
  assert.ok(results.every((x) => x.ok));
});
