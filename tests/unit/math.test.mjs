// Pure maths, checked against pm-AMM's formulas and by brute-force invariants. Run: node --test tests/unit
import test from 'node:test';
import assert from 'node:assert/strict';
import { betPayout, oddsBps, estimatePayout, priceOutcome, comboOutcome, solSlot } from '../../src/lib/ticket-math.ts';

test('bet_payout: winners split the whole pool pro rata, last claimer gets the remainder (no money stuck)', () => {
  for (let k = 0; k < 2000; k++) {
    const stakes = Array.from({ length: 1 + (k % 7) }, (_, i) => BigInt(1_000_000 + ((k * 7919 + i * 104729) % 250_000_000)));
    const total = stakes.reduce((a, b) => a + b, 0n);
    const pool = total + BigInt((k * 31337) % 90_000_000); // pool >= winning stakes (pm-AMM LP cap guarantees this)
    let claimed = 0n, paid = 0n;
    for (const s of stakes) { const p = betPayout(pool, s, total, claimed, paid); assert.ok(p >= s, 'a winner never gets less than their stake when pool >= stakes'); claimed += s; paid += p; }
    assert.equal(paid, pool, 'everything in the pool is paid out');
  }
});
test('bet_payout edge cases', () => {
  assert.equal(betPayout(0n, 5n, 0n, 0n, 0n), 0n);
  assert.equal(betPayout(100n, 0n, 10n, 0n, 0n), 0n);
  assert.equal(betPayout(2_999_999n, 2_000_000n, 2_000_000n, 0n, 0n), 2_999_999n); // the localnet case: single winner takes the pool
});
test('odds in basis points', () => {
  assert.equal(oddsBps(0n, 0n), 5000);
  assert.equal(oddsBps(3n, 1n), 7500);
  assert.equal(oddsBps(1_000_000n, 1_000_000n), 5000);
  assert.equal(oddsBps(1n, 2n), 3333);
});
test('estimate equals pm-AMM payout for a single new stake when nobody trades', () => {
  const yes = 1_000_000n, no = 1_000_000n, stake = 5_000_000n;
  const e = estimatePayout(yes, no, 'yes', stake);
  const pool = yes + no + stake, winTotal = yes + stake;
  assert.equal(e, betPayout(pool, stake, winTotal, 0n, 0n));
  assert.equal(e, 5_833_333n); // 7M × 5M ÷ 6M, floored
  assert.equal(estimatePayout(0n, 0n, 'no', 0n), 0n);
});
test('price lane: strictly above is YES, a tie is NO', () => {
  assert.equal(priceOutcome(5626n, 5625n, true), 1);
  assert.equal(priceOutcome(5625n, 5625n, true), 2);
  assert.equal(priceOutcome(5624n, 5625n, true), 2);
  assert.equal(priceOutcome(5624n, 5625n, false), 1);
  assert.equal(priceOutcome(5625n, 5625n, false), 2);
});
test('combo: both legs must hit, a voided leg gives no result', () => {
  assert.equal(comboOutcome(1, 2, 1, 2), 1);
  assert.equal(comboOutcome(1, 1, 1, 2), 2);
  assert.equal(comboOutcome(2, 2, 1, 2), 2);
  assert.equal(comboOutcome(0, 1, 1, 1), null);
  assert.equal(comboOutcome(1, 0, 1, 1), null);
});
test('SOL slots: close on a half hour at least 40 min ahead, end 30 min later, strike on $0.25 steps', () => {
  for (let m = 0; m < 24 * 60; m += 7) {
    const now = Date.UTC(2026, 11, 5, 0, 0) + m * 60_000 + 13_000;
    const { close, end } = solSlot(now, 100);
    assert.ok(close - now >= 40 * 60_000 && close - now < 70 * 60_000);
    assert.equal(close % (30 * 60_000), 0); assert.equal(end - close, 30 * 60_000);
    assert.ok(end - now <= 7 * 86400_000 && end - now >= 300_000, 'inside pm-AMM duration limits');
  }
  assert.equal(solSlot(0, 56.13).strike, 56.25); assert.equal(solSlot(0, 56.12).strike, 56);
});
