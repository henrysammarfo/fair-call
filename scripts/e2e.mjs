// End to end test against a running LOCAL server (FC_DEV_LOGIN=1). Takes about 6 minutes:
// the market must close before the referees can decide it.
// Usage: BASE=http://localhost:3000 node scripts/e2e.mjs
const BASE = process.env.BASE || 'http://localhost:3000';
if (process.env.VERCEL_BYPASS) (await import('./vercel-fetch.mjs')).install();
let fails = 0;
const ok = (cond, what) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${what}`); if (!cond) fails++; };
async function login(who, name) {
  const r = await fetch(BASE + '/api/dev/login', { method: 'POST', headers: { 'content-type': 'application/json', origin: BASE, ...(process.env.ADMIN_TOKEN ? { 'x-admin-token': process.env.ADMIN_TOKEN } : {}) }, body: JSON.stringify({ who, name }) });
  const c = r.headers.getSetCookie().map((x) => x.split(';')[0]).join('; ');
  return async (path, body) => {
    const x = await fetch(BASE + path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', origin: BASE, cookie: c }, body: body ? JSON.stringify(body) : undefined });
    return { status: x.status, j: await x.json().catch(() => ({})) };
  };
}
const t0 = Date.now();
const a = await login('e2ea', 'Test Ama'), b = await login('e2eb', 'Test Kofi');
const balA0 = BigInt((await a('/api/me')).j.balance ?? 0);
ok(balA0 > 0n, 'signed in user has USDC (Circle devnet)');

const blocked = await fetch(BASE + '/api/markets', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://evil.example' }, body: '{}' });
ok(blocked.status === 403, 'write from another site is refused');

const deadline = new Date(Date.now() + 5 * 60e3 + 20e3).toISOString();
const made = await a('/api/markets', {
  question: 'Will Bitcoin trade above 50,000 US dollars on CoinGecko at the deadline?', category: 'Money',
  yes_means: 'The CoinGecko Bitcoin page shows a price above 50,000 US dollars when the referee checks after the deadline.',
  no_means: 'The CoinGecko Bitcoin page shows a price of 50,000 US dollars or less.',
  sources: [{ name: 'CoinGecko Bitcoin', url: 'https://www.coingecko.com/en/coins/bitcoin' }],
  unclear_rule: 'If the sources disagree, are missing, or do not show the answer, nobody wins and everyone gets back what they put in.', deadline,
});
ok(made.status < 300 && made.j.slug, 'market created in the Fair Call program');
const slug = made.j.slug;
let m = (await a(`/api/markets/${slug}`)).j;
ok(m.onchain && m.onchain.status === 0 && m.onchain.ruleHash === m.market.rule_hash, 'rules fingerprint on chain matches the database');

ok((await a(`/api/markets/${slug}/trade`, { side: 'yes', action: 'buy', amount: 2 })).status === 200, 'Yes bet placed (2 USDC)');
ok((await b(`/api/markets/${slug}/trade`, { side: 'no', action: 'buy', amount: 1 })).status === 200, 'No bet placed (1 USDC)');
ok((await a(`/api/markets/${slug}/trade`, { side: 'yes', action: 'sell', amount: 1 })).status >= 400, 'selling is refused: bets stay in');
ok((await a(`/api/markets/${slug}/decide`, {})).status >= 400, 'referee refuses before the deadline');
m = (await a(`/api/markets/${slug}`)).j;
const seed = BigInt(made.j.seed ?? 0);
ok(BigInt(m.market.pool_yes) === seed + 2_000_000n && BigInt(m.market.pool_no) === seed + 1_000_000n, `vault pools add up (house seed ${Number(seed) / 1e6} each side + bets)`);
ok(m.market.mint === (process.env.EXPECT_MINT || '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'), 'market escrows Circle devnet USDC');

const wait = new Date(deadline).getTime() - Date.now() + 8000;
console.log(`waiting ${Math.round(wait / 1000)} s for the deadline...`);
await new Promise((r) => setTimeout(r, Math.max(0, wait)));
ok((await a(`/api/markets/${slug}/trade`, { side: 'yes', action: 'buy', amount: 1 })).status >= 400, 'no bets after the deadline');
const d = await a(`/api/markets/${slug}/decide`, {});
console.log('verdict', JSON.stringify(d.j));
ok(d.j.status === 'settled' && d.j.outcome === 'yes', 'three referees settle it Yes with checked quotes');
m = (await a(`/api/markets/${slug}`)).j;
ok(m.onchain.status === 1 && /^[0-9a-f]{64}$/.test(m.onchain.votesHash) && !/^0+$/.test(m.onchain.votesHash), 'verdict and referee answer fingerprint stored in the program');
const c1 = await a(`/api/markets/${slug}/collect`, {});
ok(c1.status === 200 && BigInt(c1.j.amount) > 2_000_000n, `winner collects more than they put in (${c1.j.amount})`);
ok((await a(`/api/markets/${slug}/collect`, {})).status >= 400, 'cannot collect twice');
ok((await b(`/api/markets/${slug}/collect`, {})).status >= 400, 'losing side has nothing to collect');
console.log(`\n${fails ? fails + ' FAILED' : 'ALL PASSED'} in ${Math.round((Date.now() - t0) / 1000)} s  market: ${BASE}/markets/${slug}`);
process.exit(fails ? 1 : 0);
