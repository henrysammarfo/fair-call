/** Market rules shared by the browser and the server, so the UI shows exactly what the API enforces. */

/** Sources a market may name. Reputable price, news, sports and official pages only; the referees read nothing else. */
export const SOURCE_ALLOW = [
  'coingecko.com', 'coinmarketcap.com', 'binance.com', 'coinbase.com', 'kraken.com', 'finance.yahoo.com', 'google.com/finance',
  'reuters.com', 'apnews.com', 'bbc.com', 'bbc.co.uk', 'aljazeera.com', 'bloomberg.com', 'ft.com', 'cnbc.com',
  'espn.com', 'premierleague.com', 'fifa.com', 'uefa.com', 'cafonline.com', 'nba.com', 'olympics.com', 'formula1.com',
  'solana.com', 'solscan.io', 'explorer.solana.com', 'github.com', 'nasa.gov', 'who.int', 'worldbank.org', 'imf.org', 'un.org',
  'bog.gov.gh', 'ghanafa.org', 'myjoyonline.com', 'graphic.com.gh', 'citinewsroom.com', 'timeanddate.com', 'weather.com', 'met.gov.gh',
];
/** Official government sites count too (.gov, .gov.gh, .gov.uk, .int, ...). */
export function sourceAllowed(url: string): boolean {
  let u: URL; try { u = new URL(url); } catch { return false; }
  if (u.protocol !== 'https:') return false;
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  const hp = host + u.pathname.toLowerCase();
  if (/(^|\.)gov(\.[a-z]{2})?$/.test(host) || host.endsWith('.int')) return true;
  return SOURCE_ALLOW.some((d) => (d.includes('/') ? hp.startsWith(d) || hp.startsWith('www.' + d) : host === d || host.endsWith('.' + d)));
}

export const MIN_BET = 1;
/** Betting stops 10 minutes before the deadline. Short demo markets (under 30 minutes) stop in their last third instead. */
export function bettingClosesAt(createdAt: string | Date, deadline: string | Date): number {
  const c = new Date(createdAt).getTime(), d = new Date(deadline).getTime();
  return d - Math.min(10 * 60e3, Math.max(0, (d - c) / 3));
}
