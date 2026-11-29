// Seeds demo markets through the real API, as real (dev login) users, so every row has real chain receipts.
// Needs a LOCAL dev server started with FC_DEV_LOGIN=1 (the dev login route is off on Vercel and in production builds).
// Usage: BASE=http://localhost:3000 node scripts/seed.mjs [short|long|all]
const BASE = process.env.BASE || 'http://localhost:3000';
const mode = process.argv[2] || 'all';
const iso = (ms) => new Date(Date.now() + ms).toISOString();
const D = 86400e3, M = 60e3;

async function login(who, name) {
  const r = await fetch(BASE + '/api/dev/login', { method: 'POST', headers: { 'content-type': 'application/json', origin: BASE, ...(process.env.ADMIN_TOKEN ? { 'x-admin-token': process.env.ADMIN_TOKEN } : {}) }, body: JSON.stringify({ who, name }) });
  if (!r.ok) throw new Error('login ' + r.status + ' ' + (await r.text()));
  const c = r.headers.getSetCookie().map((x) => x.split(';')[0]).join('; ');
  return (path, body) => fetch(BASE + path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', origin: BASE, cookie: c }, body: body ? JSON.stringify(body) : undefined })
    .then(async (x) => { const j = await x.json().catch(() => ({})); if (!x.ok) throw new Error(path + ' ' + x.status + ' ' + JSON.stringify(j)); return j; });
}

const SHORT = [
  { question: 'Will Bitcoin trade above 50,000 US dollars on CoinGecko at the deadline?', category: 'Money', ms: 6 * M,
    yes_means: 'The CoinGecko Bitcoin price at the deadline (the recorded price nearest the deadline time) is above 50,000 US dollars.',
    no_means: 'The CoinGecko Bitcoin price at the deadline is 50,000 US dollars or less.',
    sources: [{ name: 'CoinGecko Bitcoin', url: 'https://www.coingecko.com/en/coins/bitcoin' }], bets: [['ama', 'yes', 40], ['kofi', 'yes', 25], ['esi', 'no', 10]] },
  { question: 'Will Solana trade above 1,000 US dollars on CoinGecko at the deadline?', category: 'Money', ms: 6 * M,
    yes_means: 'The CoinGecko Solana price at the deadline (the recorded price nearest the deadline time) is above 1,000 US dollars.',
    no_means: 'The CoinGecko Solana price at the deadline is 1,000 US dollars or less.',
    sources: [{ name: 'CoinGecko Solana', url: 'https://www.coingecko.com/en/coins/solana' }], bets: [['kofi', 'no', 30], ['esi', 'yes', 8], ['ama', 'no', 15]] },
  // A question the sources cannot answer, to show the refund path: nobody wins, everyone gets their stake back.
  { question: 'Will the Accra Metropolitan Assembly announce free bus rides for Christmas Day by the deadline?', category: 'World', ms: 6 * M,
    yes_means: 'An official Accra Metropolitan Assembly page announces free bus rides on Christmas Day before the deadline.',
    no_means: 'An official page says there will be no free bus rides on Christmas Day.',
    sources: [{ name: 'Example page', url: 'https://example.com' }], bets: [['esi', 'yes', 12], ['kofi', 'no', 9]] },
];
const LONG = [
  { question: 'Will Bitcoin close above 100,000 US dollars on 4 December 2026?', category: 'Money', ms: 6 * D,
    yes_means: 'CoinGecko shows Bitcoin above 100,000 US dollars at the deadline.', no_means: 'CoinGecko shows Bitcoin at or below 100,000 US dollars at the deadline.',
    sources: [{ name: 'CoinGecko Bitcoin', url: 'https://www.coingecko.com/en/coins/bitcoin' }], bets: [['ama', 'yes', 30], ['kofi', 'no', 20]] },
  { question: 'Will it rain in Accra on 30 November 2026?', category: 'Weather', ms: 2 * D,
    yes_means: 'Weather history for Accra shows any rain recorded on 30 November 2026.', no_means: 'Weather history for Accra shows no rain recorded on 30 November 2026.',
    sources: [{ name: 'Time and Date, Accra weather history', url: 'https://www.timeanddate.com/weather/ghana/accra/historic' }], bets: [['esi', 'no', 12], ['kofi', 'yes', 6]] },
  { question: 'Will Arsenal win their next Premier League match?', category: 'Sport', ms: 5 * D,
    yes_means: 'The official result shows Arsenal won their first Premier League match played after the market opened.', no_means: 'Arsenal drew or lost that match.',
    sources: [{ name: 'Premier League results', url: 'https://www.premierleague.com/results' }, { name: 'BBC Sport Arsenal', url: 'https://www.bbc.com/sport/football/teams/arsenal' }], bets: [['kofi', 'yes', 35], ['ama', 'no', 10]] },
  { question: 'Will Ghana report yearly inflation below 10 percent for November 2026?', category: 'Money', ms: 20 * D,
    yes_means: 'Ghana Statistical Service reports yearly consumer price inflation for November 2026 below 10 percent.', no_means: 'The reported figure is 10 percent or higher.',
    sources: [{ name: 'Ghana Statistical Service', url: 'https://statsghana.gov.gh/' }], bets: [['esi', 'yes', 18]] },
  { question: 'Will SpaceX launch a Starship test flight before 31 December 2026?', category: 'Tech', ms: 32 * D,
    yes_means: 'SpaceX lists a Starship flight with a launch date before 31 December 2026 after the market opened.', no_means: 'No new Starship flight launches before 31 December 2026.',
    sources: [{ name: 'SpaceX updates', url: 'https://www.spacex.com/updates' }, { name: 'Wikipedia Starship flight tests', url: 'https://en.wikipedia.org/wiki/List_of_Starship_flight_tests' }], bets: [['ama', 'yes', 22], ['esi', 'no', 9]] },
  { question: 'Will the Black Stars play an official match before 20 December 2026?', category: 'Sport', ms: 21 * D,
    yes_means: 'The Ghana national team plays any official international match before 20 December 2026.', no_means: 'No official match is played in that time.',
    sources: [{ name: 'Ghana Football Association', url: 'https://www.ghanafa.org/' }], bets: [['kofi', 'no', 7]] },
  { question: 'Will Apple announce a new iPhone model before 15 December 2026?', category: 'Tech', ms: 16 * D,
    yes_means: 'Apple Newsroom announces a new iPhone model between the market opening and the deadline.', no_means: 'No new iPhone model is announced in that time.',
    sources: [{ name: 'Apple Newsroom', url: 'https://www.apple.com/newsroom/' }], bets: [['esi', 'no', 14], ['ama', 'no', 6]] },
  { question: 'Will Accra reach 33 degrees Celsius on 1 December 2026?', category: 'Weather', ms: 3 * D,
    yes_means: 'Weather history for Accra shows a high of 33 degrees Celsius or more on 1 December 2026.', no_means: 'The recorded high is below 33 degrees Celsius.',
    sources: [{ name: 'Time and Date, Accra weather history', url: 'https://www.timeanddate.com/weather/ghana/accra/historic' }], bets: [['kofi', 'yes', 11]] },
  { question: 'Will Ethereum trade above 5,000 US dollars on 10 December 2026?', category: 'Money', ms: 12 * D,
    yes_means: 'CoinGecko shows Ethereum above 5,000 US dollars at the deadline.', no_means: 'CoinGecko shows Ethereum at or below 5,000 US dollars.',
    sources: [{ name: 'CoinGecko Ethereum', url: 'https://www.coingecko.com/en/coins/ethereum' }], bets: [['ama', 'no', 16], ['kofi', 'yes', 5]] },
  { question: 'Will a film earn over 100 million US dollars in its US opening weekend before 31 December 2026?', category: 'Culture', ms: 33 * D,
    yes_means: 'Box Office Mojo lists a domestic opening weekend above 100 million US dollars for a film released after the market opened.', no_means: 'No film opens above 100 million US dollars in that time.',
    sources: [{ name: 'Box Office Mojo', url: 'https://www.boxofficemojo.com/' }], bets: [['esi', 'yes', 10]] },
  { question: 'Will the Solana network process over 50 million transactions on 6 December 2026?', category: 'Tech', ms: 8 * D,
    yes_means: 'Solana Explorer or Solana Beach shows over 50 million transactions for that day.', no_means: 'The daily count is 50 million or less.',
    sources: [{ name: 'Solana Beach', url: 'https://solanabeach.io/' }], bets: [['kofi', 'yes', 9]] },
  { question: 'Will the UN Security Council hold a session on Sudan before 15 December 2026?', category: 'World', ms: 16 * D,
    yes_means: 'The UN press site lists a Security Council meeting about Sudan between the market opening and the deadline.', no_means: 'No such meeting is listed.',
    sources: [{ name: 'UN meetings coverage', url: 'https://press.un.org/en/content/security-council/meetings-coverage' }], bets: [['ama', 'yes', 8]] },
];
const unclear = 'If the sources disagree, are missing, or do not show the answer, nobody wins and everyone gets back what they put in.';

const users = {};
for (const [who, name] of [['ama', 'Ama Mensah'], ['kofi', 'Kofi Boateng'], ['esi', 'Esi Owusu']]) users[who] = await login(who, name);
const list = mode === 'short' ? SHORT : mode === 'long' ? LONG : [...SHORT, ...LONG];
for (const m of list) {
  try {
    const made = await users.ama('/api/markets', { ...m, unclear_rule: unclear, deadline: iso(m.ms), bets: undefined, ms: undefined });
    for (const [who, side, amount] of m.bets) await users[who](`/api/markets/${made.slug}/trade`, { side, action: 'buy', amount: Math.max(2, Math.round(amount / 2)) });
    console.log('seeded', made.slug);
  } catch (e) { console.log('FAILED', m.question.slice(0, 50), String(e).slice(0, 300)); }
}
