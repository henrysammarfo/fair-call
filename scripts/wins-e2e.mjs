// Live test for win cards on a deployed preview: a short FCALL market, winners and a loser, the referees settle it,
// then the "You won" card shows once in a real browser, never again after a reload, and the share image renders.
// Usage: BASE=... ADMIN_TOKEN=... [VERCEL_BYPASS=...] node scripts/wins-e2e.mjs   (about 7 minutes)
import fs from 'node:fs';
const BASE = process.env.BASE; const BY = process.env.VERCEL_BYPASS;
const H = BY ? { 'x-vercel-protection-bypass': BY } : {};
let fails = 0; const ok = (c, w) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${w}`); if (!c) fails++; };
const tag = Date.now().toString(36).slice(-5);
async function login(who) {
  const r = await fetch(BASE + '/api/dev/login', { method: 'POST', headers: { ...H, 'content-type': 'application/json', origin: BASE, 'x-admin-token': process.env.ADMIN_TOKEN }, body: JSON.stringify({ who, name: 'Test ' + who }) });
  const cookie = r.headers.getSetCookie().map((x) => x.split(';')[0]).join('; ');
  const call = async (path, body) => { const x = await fetch(BASE + path, { method: body ? 'POST' : 'GET', headers: { ...H, 'content-type': 'application/json', origin: BASE, cookie }, body: body ? JSON.stringify(body) : undefined }); return { status: x.status, j: await x.json().catch(() => ({})) }; };
  return { cookie, call, status: r.status };
}
const names = ['a', 'b', 'c', 'd', 'e'].map((x) => 'wc' + x + tag);
const U = await Promise.all(names.map(login));
ok(U.every((u) => u.status === 200), 'test players signed in');
for (const u of U) await u.call('/api/faucet/fcall', {});
const [A, B, C, D, E] = U;
const deadline = new Date(Date.now() + 5 * 60e3 + 20e3).toISOString();
const made = await A.call('/api/markets', { question: 'Will Bitcoin trade above 50,000 US dollars on CoinGecko at the deadline?', category: 'Money', token: 'FCALL',
  yes_means: 'The CoinGecko Bitcoin price at the deadline (the recorded price nearest the deadline time) is above 50,000 US dollars.', no_means: 'The CoinGecko Bitcoin price at the deadline is 50,000 US dollars or less.',
  sources: [{ name: 'CoinGecko Bitcoin', url: 'https://www.coingecko.com/en/coins/bitcoin' }], unclear_rule: 'If the sources disagree, are missing, or do not show the answer, nobody wins and everyone gets back what they put in.', deadline });
ok(made.status < 300 && made.j.slug, 'FCALL market created ' + (made.j.error ?? ''));
const slug = made.j.slug;
for (const [u, side, amt] of [[A, 'yes', 10], [B, 'no', 5], [C, 'yes', 2], [D, 'yes', 2], [E, 'yes', 2]]) {
  const r = await u.call(`/api/markets/${slug}/trade`, { side, action: 'buy', amount: amt });
  ok(r.status === 200, `${side} bet of ${amt} FCALL ${r.j.error ?? ''}`);
}
ok(((await A.call('/api/wins')).j.wins ?? []).every((w) => w.slug !== slug), 'no card before the verdict');
const wait = new Date(deadline).getTime() - Date.now() + 8000;
console.log(`waiting ${Math.round(wait / 1000)} s for the deadline...`);
await new Promise((r) => setTimeout(r, Math.max(0, wait)));
let d; for (let i = 0; i < 4; i++) { d = await A.call(`/api/markets/${slug}/decide`, {}); if (d.j.status === 'settled' || d.j.status === 'review') break; await new Promise((r) => setTimeout(r, 15000)); }
console.log('verdict', JSON.stringify(d.j));
ok(d.j.status === 'settled' && d.j.outcome === 'yes', 'settled Yes');
const wa = (await A.call('/api/wins')).j.wins ?? [];
const card = wa.find((w) => w.slug === slug);
ok(card && card.kind === 'win' && card.side === 'yes' && card.token === 'FCALL' && BigInt(card.payout) > 10_000_000n, `winner has an unseen card (payout ${card?.payout})`);
ok(((await B.call('/api/wins')).j.wins ?? []).every((w) => w.slug !== slug), 'loser has no card');
const again = (await A.call('/api/wins')).j.wins ?? [];
ok(again.filter((w) => w.slug === slug).length === 1, 'asking twice gives one card, not two');
const og = await fetch(`${BASE}/api/og/win/${card.id}`, { headers: H });
const png = Buffer.from(await og.arrayBuffer());
ok(og.status === 200 && og.headers.get('content-type') === 'image/png' && png.length > 10000, `share image renders (${og.status} ${og.headers.get('content-type')} ${png.length} bytes)`);
const page = await (await fetch(`${BASE}/share/win/${card.id}`, { headers: H })).text();
ok(/property="og:image" content="[^"]*\/api\/og\/win\//.test(page) && /twitter:card" content="summary_large_image"/.test(page), 'share page carries og:image and a large X card');
ok((await fetch(`${BASE}/api/og/win/not-an-id`, { headers: H })).status === 404, 'bad share id is a clean 404');
ok((await B.call(`/api/wins/${card.id}/seen`, {})).j.seen === false, 'someone else cannot mark the card seen');
fs.writeFileSync('/tmp/wc-state.json', JSON.stringify({ slug, card, players: U.map((u) => ({ cookie: u.cookie })) }), { mode: 0o600 });
console.log(`\nAPI ${fails ? fails + ' FAILED' : 'ALL PASSED'}  market ${BASE}/markets/${slug}  share ${BASE}/share/win/${card?.id}`);
process.exit(fails ? 1 : 0);
