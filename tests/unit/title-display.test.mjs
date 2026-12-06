// SOL ticket titles keep the decimal in stored copy and in the display splitter.
import test from 'node:test';
import assert from 'node:assert/strict';
import { splitPricedTitle, pricedTitleString } from '../../src/lib/client/pricedTitle.ts';

function solCopy(strike, hhmm = '01:30') {
  const label = `$${strike.toFixed(2)}`;
  return {
    label,
    title: `SOL above ${label} at ${hhmm} UTC`,
    yes: `SOL is above ${label}`,
    no: `SOL is ${label} or lower`,
    rule: `strictly above ${strike.toFixed(2)} USD. No if it is ${strike.toFixed(2)} or lower.`,
  };
}

test('inventory-style SOL copy always keeps two decimal places', () => {
  for (const strike of [56.75, 59, 0.25, 123.5, 58.00, 9.75]) {
    const c = solCopy(strike);
    assert.match(c.label, /^\$\d+\.\d{2}$/, c.label);
    assert.doesNotMatch(c.title, /\$\d{3,}(?!\.\d)/, c.title);
    assert.ok(c.title.includes(c.label));
    assert.ok(c.yes.includes(c.label));
    assert.ok(c.no.includes(c.label));
    assert.ok(c.rule.includes(strike.toFixed(2)));
  }
  assert.equal(solCopy(56.75).title, 'SOL above $56.75 at 01:30 UTC');
  assert.notEqual(solCopy(56.75).title, 'SOL above $5675 at 01:30 UTC');
});

test('display splitter keeps $56.75 and never emits $5675', () => {
  const title = 'SOL above $56.75 at 01:30 GMT';
  const parts = splitPricedTitle(title);
  assert.deepEqual(parts, [
    { type: 'text', value: 'SOL above ' },
    { type: 'price', dollars: '56', cents: '75' },
    { type: 'text', value: ' at 01:30 GMT' },
  ]);
  assert.equal(pricedTitleString(title), title);
  assert.equal(pricedTitleString('SOL above $59.00 at 10:30 UTC'), 'SOL above $59.00 at 10:30 UTC');
  assert.equal(pricedTitleString('Will the Fed cut rates?'), 'Will the Fed cut rates?');
});

test('localTitle-style clock rewrite does not touch the strike', () => {
  const title = 'SOL above $56.75 at 01:30 UTC';
  const local = title.replace(/ at \d\d:\d\d UTC$/, ' at 01:30 GMT');
  assert.equal(local, 'SOL above $56.75 at 01:30 GMT');
  assert.equal(pricedTitleString(local), 'SOL above $56.75 at 01:30 GMT');
});
