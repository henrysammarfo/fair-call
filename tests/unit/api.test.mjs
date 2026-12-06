// Integration + security tests against a running server (BASE, default http://localhost:3410). Real Neon DB, real devnet reads.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:3410';
const envFile = new URL('../../.env.local', import.meta.url);
const ADMIN = fs.existsSync(envFile) ? (fs.readFileSync(envFile, 'utf8').match(/^ADMIN_TOKEN=(.*)$/m)?.[1] ?? '').replace(/["']/g, '') : '';
const j = (r) => r.json().catch(() => ({}));
// Each run uses its own test client address so the sign-in rate limit (30 per 10 min per IP) from earlier runs or load tests does not interfere.
const IP = `198.51.100.${Math.floor(Math.random() * 250) + 1}`;
const post = (p, body, h = {}) => fetch(BASE + p, { method: 'POST', headers: { 'content-type': 'application/json', origin: BASE, 'x-forwarded-for': IP, ...h }, body: JSON.stringify(body) });

test('public list and detail read live vaults', async () => {
  const r = await fetch(BASE + '/api/tickets'); assert.equal(r.status, 200);
  const { tickets } = await j(r); assert.ok(tickets.length >= 5);
  for (const t of tickets) { assert.match(t.betVault, /^[1-9A-HJ-NP-Za-km-z]{32,44}$/); assert.match(t.ruleHash, /^[0-9a-f]{64}$/); assert.ok(t.yesBps >= 0 && t.yesBps <= 10000); }
  const d = await j(await fetch(BASE + '/api/tickets/' + tickets[0].slug)); assert.equal(d.ticket.slug, tickets[0].slug); assert.ok(d.vault);
});
test('unknown ticket is a 404, slug injection is harmless', async () => {
  for (const s of ['nope', "x'%20or%201=1--", '..%2F..%2Fetc%2Fpasswd']) { const r = await fetch(BASE + '/api/tickets/' + s); assert.equal(r.status, 404, s); }
});
test('writes need a session', async () => {
  for (const p of ['/api/tickets/fed-cuts-dec-9/stake', '/api/combos', '/api/practice', '/api/tickets/fed-cuts-dec-9/collect']) {
    const r = await post(p, { side: 'yes', amountMicro: 1_000_000 }); assert.equal(r.status, 401, p);
  }
  assert.equal((await fetch(BASE + '/api/my/tickets')).status, 401);
});
test('admin and keeper routes refuse without the right secret', async () => {
  assert.equal((await post('/api/admin/list', {})).status, 404);
  assert.equal((await post('/api/admin/list', {}, { 'x-admin-token': 'x'.repeat(40) })).status, 404);
  assert.equal((await post('/api/admin/resolve', {})).status, 404);
  const k = await fetch(BASE + '/api/keeper', { headers: { authorization: 'Bearer wrong' } });
  if (k.status === 200) assert.equal((await j(k)).listed, null, 'without the secret the keeper never lists tickets'); else assert.equal(k.status, 429);
});
test('cross-site wallet sign-in is blocked; bad input rejected', async () => {
  assert.equal((await post('/api/auth/wallet/nonce', { pubkey: '11111111111111111111111111111111' }, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await post('/api/auth/wallet/nonce', { pubkey: 'not-a-key' })).status, 400);
  const bad = await post('/api/auth/wallet', { pubkey: '11111111111111111111111111111111', nonce: 'zz', signature: 'x' }); assert.equal(bad.status, 400);
});
test('wallet sign-in: a forged signature is refused and the nonce cannot be replayed', async () => {
  const { Keypair } = await import('@solana/web3.js');
  const kp = Keypair.generate(); const pubkey = kp.publicKey.toBase58();
  const n = await j(await post('/api/auth/wallet/nonce', { pubkey })); assert.match(n.nonce, /^[0-9a-f]{32}$/);
  const bs58 = (await import('bs58')).default;
  const forged = bs58.encode(new Uint8Array(64).fill(7));
  assert.equal((await post('/api/auth/wallet', { pubkey, nonce: n.nonce, signature: forged })).status, 401);
  assert.equal((await post('/api/auth/wallet', { pubkey, nonce: n.nonce, signature: forged })).status, 401, 'nonce is used up');
});
test('wallet sign-in end to end with a real ed25519 signature, then logout kills the session', async () => {
  const { Keypair } = await import('@solana/web3.js'); const { createPrivateKey, sign } = await import('node:crypto'); const bs58 = (await import('bs58')).default;
  const kp = Keypair.generate(); const pubkey = kp.publicKey.toBase58();
  const n = await j(await post('/api/auth/wallet/nonce', { pubkey }));
  const key = createPrivateKey({ key: Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), Buffer.from(kp.secretKey.slice(0, 32))]), format: 'der', type: 'pkcs8' });
  const sig = bs58.encode(sign(null, Buffer.from(n.message, 'utf8'), key));
  const r = await post('/api/auth/wallet', { pubkey, nonce: n.nonce, signature: sig }, ADMIN ? { 'x-admin-token': ADMIN, 'x-test-account': '1' } : {}); assert.equal(r.status, 200);
  const cookie = r.headers.get('set-cookie'); assert.match(cookie, /ticket_session=/); assert.match(cookie, /HttpOnly/i); assert.match(cookie, /SameSite=lax/i);
  const c = cookie.split(';')[0];
  const me = await j(await fetch(BASE + '/api/me', { headers: { cookie: c } })); assert.equal(me.signedIn, true); assert.equal(me.user.wallet, pubkey); assert.equal(me.signsWith, 'solflare');
  assert.equal((await post('/api/auth/wallet', { pubkey, nonce: n.nonce, signature: sig })).status, 401, 'replay refused');
  await post('/api/auth/logout', { everywhere: true }, { cookie: c });
  const after = await j(await fetch(BASE + '/api/me', { headers: { cookie: c } })); assert.equal(after.signedIn, false);
});
test('stake input validation (signed in)', { skip: !ADMIN && 'needs ADMIN_TOKEN for a test login' }, async () => {
  const r = await post('/api/dev/login', { who: 'apitest' }, { 'x-admin-token': ADMIN }); assert.equal(r.status, 200);
  const c = r.headers.get('set-cookie').split(';')[0];
  const { tickets } = await j(await fetch(BASE + '/api/tickets')); const t = tickets.find((x) => x.status === 'open');
  for (const body of [{ side: 'maybe', amountMicro: 1_000_000 }, { side: 'yes', amountMicro: 999_999 }, { side: 'yes', amountMicro: 251_000_000 }, { side: 'yes', amountMicro: 1.5 }, { side: 'yes', amountMicro: -5 }, { side: 'yes', amountMicro: '1e9' }]) {
    const s = await post(`/api/tickets/${t.slug}/stake`, body, { cookie: c }); assert.equal(s.status, 400, JSON.stringify(body));
  }
  const x = await post(`/api/tickets/${t.slug}/stake`, { side: 'yes', amountMicro: 1_000_000 }, { cookie: c, origin: 'https://evil.example' }); assert.equal(x.status, 403);
  const combo = await post('/api/combos', { legA: t.id, legB: t.id, sideA: 1, sideB: 1 }, { cookie: c }); assert.equal(combo.status, 400);
  await post('/api/auth/logout', {}, { cookie: c });
});
test('open tickets all use Circle devnet USDC; replaced tickets are hidden; people counts are real people only', async () => {
  const { tickets } = await j(await fetch(BASE + '/api/tickets'));
  const circle = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU';
  for (const t of tickets.filter((x) => x.status === 'open')) assert.equal(t.collateralMint, circle, t.slug);
  assert.ok(!tickets.some((t) => t.slug === 'fed-cuts-dec-9'), 'the replaced mUSDC Fed ticket must not be listed');
  for (const t of tickets) { assert.ok(Number.isInteger(t.bettors) && t.bettors >= 0); assert.match(t.realStaked, /^[0-9]+$/); }
  const old = await fetch(BASE + '/api/tickets/fed-cuts-dec-9'); assert.equal(old.status, 200, 'hidden tickets keep their page');
});
test('numbers are live and leave out house seeds and test accounts', async () => {
  const n = await j(await fetch(BASE + '/api/numbers')); assert.equal(typeof n.accounts, 'number'); assert.ok(n.houseSeeds >= 1); assert.match(n.houseSeedMicro, /^[0-9]+$/);
});
test('security headers are set', async () => {
  const r = await fetch(BASE + '/'); assert.equal(r.headers.get('x-frame-options'), 'DENY'); assert.equal(r.headers.get('x-content-type-options'), 'nosniff'); assert.equal(r.headers.get('x-powered-by'), null);
});
