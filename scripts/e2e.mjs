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
    const go = () => fetch(BASE + path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', origin: BASE, cookie: c }, body: body ? JSON.stringify(body) : undefined });
    let x; for (let i = 0; ; i++) { try { x = await go(); break; } catch (e) { if (body || i >= 3) throw e; await new Promise((r) => setTimeout(r, 1500)); } } // reads retry on a dropped socket
    return { status: x.status, j: await x.json().catch(() => ({})) };
  };
}
const t0 = Date.now();
const a = await login(process.env.E2E_A || 'e2ea', 'Test Ama'), b = await login(process.env.E2E_B || 'e2eb', 'Test Kofi');
const balA0 = BigInt((await a('/api/me')).j.balance ?? 0);
ok(balA0 > 0n, 'signed in user has USDC (Circle devnet)');

const blocked = await fetch(BASE + '/api/markets', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://evil.example' }, body: '{}' });
ok(blocked.status === 403, 'write from another site is refused');

const USDC = process.env.EXPECT_MINT || '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU';
const FCALL = process.env.EXPECT_FCALL || '8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53';
const only = (process.env.TOKENS || 'USDC,FCALL').split(',');

// FCALL faucet: 100 FCALL per account per 24 hours, enforced on the server.
if (only.includes('FCALL')) {
  for (const [u, n] of [[a, 'a'], [b, 'b']]) {
    const f1 = await u('/api/faucet/fcall', {});
    ok(f1.status === 200 || f1.status === 429, `FCALL faucet answers for ${n} (${f1.status})`);
    const f2 = await u('/api/faucet/fcall', {});
    ok(f2.status === 429, `FCALL faucet refuses a second claim inside 24 hours for ${n}`);
  }
  const fb = BigInt((await a('/api/me')).j.fcall ?? 0);
  ok(fb >= 10_000_000n, `user holds FCALL (${Number(fb) / 1e6})`);
}

// Audit fixes: trusted sources only, and the API enforces the smallest bet.
{
  const bad = await a('/api/markets', { question: 'Will this random blog say yes at the deadline?', category: 'World', yes_means: 'The blog says yes.', no_means: 'The blog says no.',
    sources: [{ name: 'Random blog', url: 'https://random-blog.example.net/post' }], unclear_rule: 'Refund.', deadline: new Date(Date.now() + 20 * 60e3).toISOString() });
  ok(bad.status === 400 && /trusted sources/i.test(bad.j.error ?? ''), 'a source outside the trusted list is refused');
}
async function market(token) {
  // Circle devnet USDC is scarce (faucet only), so USDC markets use the 1 USDC minimum on both sides.
  const big = token === 'FCALL' ? 10_000_000n : 1_000_000n, small = token === 'FCALL' ? 5_000_000n : 1_000_000n;
  const L = (x) => `[${token}] ${x}`;
  const deadline = new Date(Date.now() + 5 * 60e3 + 20e3).toISOString();
  const made = await a('/api/markets', {
    question: 'Will Bitcoin trade above 50,000 US dollars on CoinGecko at the deadline?', category: 'Money', token,
    yes_means: 'The CoinGecko Bitcoin price at the deadline (the recorded price nearest the deadline time) is above 50,000 US dollars.',
    no_means: 'The CoinGecko Bitcoin price at the deadline is 50,000 US dollars or less.',
    sources: [{ name: 'CoinGecko Bitcoin', url: 'https://www.coingecko.com/en/coins/bitcoin' }],
    unclear_rule: 'If the sources disagree, are missing, or do not show the answer, nobody wins and everyone gets back what they put in.', deadline,
  });
  ok(made.status < 300 && made.j.slug, L('market created in the Fair Call program ' + JSON.stringify(made.j.error ?? '')));
  const slug = made.j.slug;
  let m = (await a(`/api/markets/${slug}`)).j;
  ok(m.onchain && m.onchain.status === 0 && m.onchain.ruleHash === m.market.rule_hash, L('rules fingerprint on chain matches the database'));
  ok(m.market.mint === (token === 'FCALL' ? FCALL : USDC) && m.market.token === token, L(`market escrows ${token}`));
  ok((await a(`/api/markets/${slug}/trade`, { side: 'yes', action: 'buy', amount: Number(big) / 1e6 })).status === 200, L(`Yes bet placed (${Number(big) / 1e6})`));
  ok((await b(`/api/markets/${slug}/trade`, { side: 'no', action: 'buy', amount: Number(small) / 1e6 })).status === 200, L(`No bet placed (${Number(small) / 1e6})`));
  ok((await a(`/api/markets/${slug}/trade`, { side: 'yes', action: 'sell', amount: 1 })).status >= 400, L('selling is refused: bets stay in'));
  ok((await a(`/api/markets/${slug}/trade`, { side: 'yes', action: 'buy', amount: 0.5 })).status === 400, L('a bet under the minimum is refused'));
  ok((await a(`/api/markets/${slug}/decide`, {})).status >= 400, L('referee refuses before the deadline'));
  m = (await a(`/api/markets/${slug}`)).j;
  const seed = BigInt(made.j.seed ?? 0);
  ok(BigInt(m.market.pool_yes) === seed + big && BigInt(m.market.pool_no) === seed + small, L(`vault pools add up (house seed ${Number(seed) / 1e6} each side + bets)`));
  // Betting cutoff: short markets stop taking bets in their last third, long ones 10 minutes before the deadline.
  const created = new Date(m.market.created_at).getTime(), dl = new Date(m.market.deadline).getTime();
  const closes = dl - Math.min(600e3, (dl - created) / 3);
  await new Promise((r) => setTimeout(r, Math.max(0, closes - Date.now() + 4000)));
  const late = await a(`/api/markets/${slug}/trade`, { side: 'yes', action: 'buy', amount: 1 });
  ok(Date.now() < dl && late.status === 400 && /closed/i.test(late.j.error ?? ''), L(`bets refused in the cutoff before the deadline (${late.status} ${late.j.error ?? ''} ${Math.round((dl - Date.now()) / 1000)} s left)`));
  const wait = new Date(deadline).getTime() - Date.now() + 8000;
  console.log(L(`waiting ${Math.round(wait / 1000)} s for the deadline...`));
  await new Promise((r) => setTimeout(r, Math.max(0, wait)));
  ok((await a(`/api/markets/${slug}/trade`, { side: 'yes', action: 'buy', amount: 1 })).status >= 400, L('no bets after the deadline'));
  const d = await a(`/api/markets/${slug}/decide`, {});
  console.log(L('verdict'), JSON.stringify(d.j));
  ok(d.j.status === 'settled' && d.j.outcome === 'yes', L('three referees settle it Yes with checked quotes'));
  m = (await a(`/api/markets/${slug}`)).j;
  ok((m.verdict?.evidence ?? []).some((e) => /price at the deadline \(/i.test(e.title)), L('referees read the recorded price at the deadline, not the live price'));
  const again = await a(`/api/markets/${slug}/decide`, {});
  ok(again.j.status === 'settled' && (again.j.outcome ?? 'yes') === 'yes', L('deciding again keeps the saved verdict'));
  ok(m.onchain.status === 1 && /^[0-9a-f]{64}$/.test(m.onchain.votesHash) && !/^0+$/.test(m.onchain.votesHash), L('verdict and referee answer fingerprint stored in the program'));
  const c1 = await a(`/api/markets/${slug}/collect`, {});
  ok(c1.status === 200 && BigInt(c1.j.amount) > big, L(`winner collects more than they put in (${c1.j.amount}) ${c1.j.link ?? c1.j.sig ?? ''}`));
  ok((await a(`/api/markets/${slug}/collect`, {})).status >= 400, L('cannot collect twice'));
  ok((await b(`/api/markets/${slug}/collect`, {})).status >= 400, L('losing side has nothing to collect'));
  console.log(L(`market: ${BASE}/markets/${slug}  lock tx ${made.j.lock_sig}  collect tx ${c1.j.sig ?? ''}`));
}
await Promise.all(only.map(market));
console.log(`\n${fails ? fails + ' FAILED' : 'ALL PASSED'} in ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(fails ? 1 : 0);
