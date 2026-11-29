// Unit test for win cards: the "unseen wins" query and seen marking, run on an in-memory Postgres (PGlite)
// with every real migration applied. Usage: npm run test:wins
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { NEW_WINS_SQL, UNSEEN_SQL, INSERT_SQL, SEEN_SQL, SHARE_SQL, payoutOf, isId } from '../src/lib/winsql.ts';

const db = new PGlite();
const q = async (t, p = []) => (await db.query(t, p)).rows;
for (const f of fs.readdirSync('db').filter((x) => x.endsWith('.sql')).sort()) {
  const text = fs.readFileSync('db/' + f, 'utf8').split('\n').filter((l) => !l.trim().startsWith('--')).join('\n');
  for (const stmt of text.split(/;\s*\n/).map((s) => s.trim().replace(/;$/, '')).filter(Boolean)) {
    try { await q(stmt); } catch (e) { if (!/role|policy|publication|grant|extension/i.test(String(e.message) + stmt)) throw new Error(f + ': ' + e.message); }
  }
}
const user = async (n) => (await q(`insert into users (pollar_user_id, seat_pubkey, seat_secret_enc) values ($1,$1,'x') returning id`, [n]))[0].id;
const market = async (slug, status, outcome) => (await q(`insert into markets (slug, question, yes_means, no_means, unclear_rule, deadline, rule_hash, status, outcome, market_pda) values ($1,$1,'y','n','u',now(),'h',$2,$3,'pda') returning id`, [slug, status, outcome]))[0].id;
let sig = 0;
const bet = (m, u, side, amt) => q(`insert into trades (market_id, user_id, side, action, amount_in, amount_out, price_after_bps, sig) values ($1,$2,$3,'buy',$4,$4,5000,$5)`, [m, u, side, amt, 's' + sig++]);
// What the server does: make cards for new wins, then list the unseen ones.
async function unseen(u) {
  for (const r of await q(NEW_WINS_SQL, [u])) {
    const kind = r.status === 'review' ? 'refund' : 'win';
    await q(INSERT_SQL, [u, r.market_id, kind, kind === 'win' ? r.outcome : null, kind === 'win' ? r.win_stake : r.stake, payoutOf(r, null).toString(), 'FCALL']);
  }
  return q(UNSEEN_SQL, [u]);
}

const ama = await user('ama'), kofi = await user('kofi');
const won = await market('won', 'settled', 'yes');
const lost = await market('lost', 'settled', 'no');
const open = await market('open', 'open', null);
const refunded = await market('refund', 'review', null);
await bet(won, ama, 'yes', 10_000_000); await bet(won, ama, 'no', 2_000_000); await bet(won, kofi, 'no', 5_000_000);
await bet(lost, ama, 'yes', 3_000_000); await bet(open, ama, 'yes', 1_000_000);
await bet(refunded, ama, 'no', 4_000_000);
await q(`insert into claims (market_id, user_id, amount, sig) values ($1,$2,4000000,'r1')`, [refunded, ama]);

test('unseen wins: only settled wins and refunds, never losses or open markets', async () => {
  const w = await unseen(ama);
  assert.deepEqual(w.map((x) => x.slug).sort(), ['refund', 'won']);
  const win = w.find((x) => x.slug === 'won');
  assert.equal(win.kind, 'win'); assert.equal(win.side, 'yes'); assert.equal(win.stake, '10000000'); assert.equal(win.collected, false);
  const rf = w.find((x) => x.slug === 'refund');
  assert.equal(rf.kind, 'refund'); assert.equal(rf.payout, '4000000'); assert.equal(rf.collected, true);
  assert.deepEqual(await unseen(kofi), [], 'a loser gets no card');
});

test('asking again does not make duplicate cards', async () => {
  await unseen(ama); await unseen(ama);
  assert.equal((await q('select count(*)::int n from win_cards where user_id = $1', [ama]))[0].n, 2);
});

test('seen marking: once, only by the owner, and the card never comes back', async () => {
  const [first] = await unseen(ama);
  assert.equal((await q(SEEN_SQL, [first.id, kofi])).length, 0, 'someone else cannot mark it');
  assert.equal((await q(SEEN_SQL, [first.id, ama])).length, 1);
  assert.equal((await q(SEEN_SQL, [first.id, ama])).length, 0, 'second mark is a no op');
  const left = await unseen(ama);
  assert.ok(!left.some((x) => x.id === first.id));
  for (const x of left) await q(SEEN_SQL, [x.id, ama]);
  assert.deepEqual(await unseen(ama), [], 'nothing shows after all are seen, even on another device');
});

test('collected amount wins over the estimate on the share card', async () => {
  const card = (await q('select id from win_cards where user_id = $1 and market_id = $2', [ama, won]))[0];
  await q(`insert into claims (market_id, user_id, amount, sig) values ($1,$2,13500000,'c1')`, [won, ama]);
  const s = (await q(SHARE_SQL, [card.id]))[0];
  assert.equal(s.payout, '13500000'); assert.equal(s.side, 'yes');
  assert.equal(Object.keys(s).some((k) => /user|email|wallet|seat/.test(k)), false, 'no personal data on the public card');
});

test('payout math', () => {
  assert.equal(payoutOf({ status: 'settled', outcome: 'yes', win_stake: '10', stake: '12', claimed: null }, { yes: 20n, no: 30n }), 25n);
  assert.equal(payoutOf({ status: 'settled', outcome: 'no', win_stake: '10', stake: '10', claimed: null }, { yes: 5n, no: 0n }), 10n);
  assert.equal(payoutOf({ status: 'review', outcome: null, win_stake: '0', stake: '7', claimed: null }, null), 7n);
  assert.equal(payoutOf({ status: 'settled', outcome: 'yes', win_stake: '10', stake: '10', claimed: '11' }, { yes: 1n, no: 1n }), 11n);
  assert.ok(isId('3f2a1b4c-1d2e-4f50-8a9b-0c1d2e3f4a5b')); assert.ok(!isId("1' or 1=1"));
});
