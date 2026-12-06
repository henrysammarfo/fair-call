import 'server-only';
// Ticket (new, Dec 2026). The week-one slate. Every rule names one official source and says what happens if it is missing.
// Times are UTC (Accra is UTC+0). Strikes were set on 5 Dec 2026 from the latest official prints (see docs/INVENTORY.md).
import { PublicKey } from '@solana/web3.js';
import { q, one } from '../db';
import { conn } from '../chain';
import { listTicket, treasuryUsdc, HOUSE_SEED, PRACTICE_USDC, type ListingSpec, type TicketRow } from './service';
import { FEEDS, pushFeedPda, decodePriceUpdate, USDC_MINT } from './oracle';

const D = (iso: string) => new Date(iso);
const DAY = 86400;

export const SLATE: Omit<ListingSpec, 'createdBy'>[] = [
  {
    slug: 'fed-cuts-dec-9-usdc', lane: 'official', category: 'Prints', featured: true,
    title: 'Fed cuts rates on 9 Dec', yes_means: 'The Fed lowers its target range', no_means: 'The Fed holds or raises',
    rule_text: 'Yes if the FOMC statement released on 9 December 2026 (scheduled 19:00 UTC) lowers the target range for the federal funds rate. No if the statement keeps the range unchanged or raises it. Source: the statement on federalreserve.gov. If no statement is published by 11 December 2026 19:00 UTC, the ticket is not resolved and every stake is refunded.',
    source_name: 'Federal Reserve FOMC statement', source_url: 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
    commit_end: D('2026-12-09T18:00:00Z'), market_end: D('2026-12-09T19:00:00Z'), void_grace_secs: 2 * DAY,
  },
  {
    slug: 'us-cpi-nov-above-0-2-usdc', lane: 'official', category: 'Prints', featured: true,
    title: 'US CPI (Nov) above 0.2% m/m', yes_means: 'CPI rose more than 0.2%', no_means: 'CPI rose 0.2% or less',
    rule_text: 'Yes if the BLS Consumer Price Index release scheduled for 10 December 2026 08:30 ET (13:30 UTC) reports a November 2026 CPI-U all items, seasonally adjusted, one-month percent change greater than 0.2 (so 0.3 or higher as published to one decimal). No if it is 0.2 or lower. Source: bls.gov CPI news release. If the release is not published by 12 December 2026 13:30 UTC, every stake is refunded.',
    source_name: 'US Bureau of Labor Statistics CPI release', source_url: 'https://www.bls.gov/cpi/',
    commit_end: D('2026-12-10T12:30:00Z'), market_end: D('2026-12-10T13:30:00Z'), void_grace_secs: 2 * DAY,
  },
  {
    slug: 'usd-ars-above-1630-dec-10-usdc', lane: 'official', category: 'Rates', featured: true,
    title: 'Argentine peso: USD/ARS above 1,630 on 10 Dec', yes_means: 'Official rate above 1,630', no_means: '1,630 or below',
    rule_text: 'Yes if the Banco Central de la República Argentina official USD exchange rate (Comunicación A 3500, "tipoCotizacion" in the BCRA Estadísticas Cambiarias API) for 10 December 2026 is above 1,630.00 pesos per dollar. No if it is 1,630.00 or below. This is the official rate, not the blue, MEP or CCL dollar. If BCRA publishes no rate for 10 December by 12 December 2026 21:00 UTC, every stake is refunded.',
    source_name: 'BCRA official rate (Com. A 3500)', source_url: 'https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Cotizaciones/USD',
    note: 'Official rate was 1,621.00 on 4 Dec 2026.',
    commit_end: D('2026-12-09T21:00:00Z'), market_end: D('2026-12-10T21:00:00Z'), void_grace_secs: 2 * DAY,
  },
  {
    slug: 'usd-try-above-51-dec-11-usdc', lane: 'official', category: 'Rates', featured: false,
    title: 'Turkish lira: USD/TRY above 51.00 on 11 Dec', yes_means: 'TCMB rate above 51.00', no_means: '51.00 or below',
    rule_text: 'Yes if the Central Bank of the Republic of Türkiye indicative exchange rate for US dollar, "ForexSelling", in the rates file published for 11 December 2026 (tcmb.gov.tr/kurlar) is above 51.0000 lira. No if it is 51.0000 or below. If TCMB publishes no rates for 11 December by 13 December 2026 13:00 UTC, every stake is refunded.',
    source_name: 'TCMB indicative rates', source_url: 'https://www.tcmb.gov.tr/kurlar/today.xml',
    note: 'ForexSelling was 50.8999 on 4 Dec 2026.',
    commit_end: D('2026-12-10T12:00:00Z'), market_end: D('2026-12-11T13:00:00Z'), void_grace_secs: 2 * DAY,
  },
  {
    slug: 'pgl-major-final-goes-five-usdc', lane: 'official', category: 'Esports', featured: true,
    title: 'CS2 Major final goes the full 5 maps', yes_means: 'The Grand Final ends 3–2', no_means: 'It ends 3–0 or 3–1',
    rule_text: 'Yes if the PGL CS2 Major Singapore 2026 Grand Final (best of five, scheduled 13 December 2026) is decided 3–2 according to the official result on pglesports.com. No if it ends 3–0 or 3–1. If the Grand Final is not played or no official result is posted by 15 December 2026 10:00 UTC, every stake is refunded.',
    source_name: 'PGL official results', source_url: 'https://www.pglesports.com/cs2/pgl-major-singapore-2026/',
    commit_end: D('2026-12-13T06:00:00Z'), market_end: D('2026-12-13T20:00:00Z'), void_grace_secs: 38 * 3600, // final is listed 10:00 (fan site) or 11:00 UTC (HLTV); staking closes before the 06:30 third-place match; refund point 15 Dec 10:00 UTC
  },
];

export const COMBOS: { slug: string; a: string; sa: 1 | 2; b: string; sb: 1 | 2; title: string }[] = [
  { slug: 'combo-cpi-hot-and-peso-weaker-usdc', a: 'us-cpi-nov-above-0-2-usdc', sa: 1, b: 'usd-ars-above-1630-dec-10-usdc', sb: 1, title: 'CPI above 0.2% + peso above 1,630' },
  { slug: 'combo-fed-cut-and-cpi-cool-usdc', a: 'fed-cuts-dec-9-usdc', sa: 1, b: 'us-cpi-nov-above-0-2-usdc', sb: 2, title: 'Fed cuts + CPI 0.2% or less' },
];

export async function listInventory(only: string[] | null) {
  const out: { slug: string; result: string }[] = [];
  const now = Date.now();
  for (const s of SLATE) {
    if (only && !only.includes(s.slug)) continue;
    const ex = await one<{ status: string }>('select status from tickets where slug = $1', [s.slug]);
    if (ex && ex.status !== 'failed') { out.push({ slug: s.slug, result: `exists (${ex.status})` }); continue; }
    if (ex) await q(`delete from tickets where slug = $1 and status = 'failed'`, [s.slug]);
    if (s.commit_end.getTime() - now > 7 * DAY * 1000 - 120_000) { out.push({ slug: s.slug, result: `wait: pm-AMM allows 7-day stake windows, list after ${new Date(s.commit_end.getTime() - 7 * DAY * 1000 + 300_000).toISOString()}` }); continue; }
    try { const t = await listTicket(s); out.push({ slug: s.slug, result: `listed ${t.bet_vault}` }); } catch (e) { out.push({ slug: s.slug, result: 'error: ' + String(e).slice(0, 300) }); }
  }
  for (const c of COMBOS) {
    if (only && !only.includes(c.slug)) continue;
    const ex = await one<{ status: string }>('select status from tickets where slug = $1', [c.slug]);
    if (ex && ex.status !== 'failed') { out.push({ slug: c.slug, result: `exists (${ex.status})` }); continue; }
    if (ex) await q(`delete from tickets where slug = $1 and status = 'failed'`, [c.slug]);
    const legs = await q<TicketRow>(`select * from tickets where slug = any($1) and status = 'open'`, [[c.a, c.b]]);
    const la = legs.find((l) => l.slug === c.a), lb = legs.find((l) => l.slug === c.b);
    if (!la || !lb) { out.push({ slug: c.slug, result: 'wait: legs not open yet' }); continue; }
    const w = (s: 1 | 2) => (s === 1 ? 'Yes' : 'No');
    try {
      const t = await listTicket({ slug: c.slug, lane: 'combo', category: 'Combo', featured: true, title: c.title, yes_means: 'Both legs hit', no_means: 'At least one leg misses',
        rule_text: `Combo, both must hit. Yes if ticket "${la.title}" settles ${w(c.sa)} AND ticket "${lb.title}" settles ${w(c.sb)} (each by its own locked rule). No if both settle and either misses. If either ticket is voided, this combo is not resolved and every stake is refunded after the grace period.`,
        source_name: 'The two legs, settled on chain', source_url: '/now/' + la.slug,
        commit_end: new Date(Math.min(+new Date(la.commit_end), +new Date(lb.commit_end))), market_end: new Date(Math.max(+new Date(la.market_end), +new Date(lb.market_end)) + 60_000),
        void_grace_secs: 3 * DAY, combo: { legA: la.id, legB: lb.id, sideA: c.sa, sideB: c.sb } });
      out.push({ slug: c.slug, result: `listed ${t.bet_vault}` });
    } catch (e) { out.push({ slug: c.slug, result: 'error: ' + String(e).slice(0, 300) }); }
  }
  return { out };
}

/** Rolling SOL window: keeps one open "SOL above $X at HH:MM UTC" ticket, strike = live Pyth price rounded to $0.25 (about 50/50). */
export async function autoListSol() {
  const open = await one<{ n: string }>(`select count(*)::text n from tickets where lane = 'price' and status = 'open' and hidden = false and collateral_mint = $1 and commit_end > now() + interval '15 minutes'`, [USDC_MINT.toBase58()]);
  if (Number(open?.n ?? 0) > 0) return { skipped: 'one is open' };
  if ((await treasuryUsdc()) < HOUSE_SEED * 2n + PRACTICE_USDC) return { skipped: 'treasury low: needs Circle devnet USDC from faucet.circle.com' };
  const info = await conn().getAccountInfo(pushFeedPda(FEEDS.SOL));
  const p = info ? decodePriceUpdate(info.data as Buffer) : null;
  if (!p || !p.full || Date.now() / 1000 - p.publishTime > 300) return { skipped: 'no fresh Pyth price' };
  const px = Number(p.price) * 10 ** p.expo;
  const strike = Math.round(px * 4) / 4;
  const strikeRaw = BigInt(Math.round(strike * 10 ** -p.expo));
  const close = new Date(Math.ceil((Date.now() + 40 * 60_000) / (30 * 60_000)) * 30 * 60_000);
  const end = new Date(close.getTime() + 30 * 60_000);
  const hhmm = end.toISOString().slice(11, 16);
  const day = end.toISOString().slice(0, 10);
  const label = `$${strike.toFixed(2)}`;
  const t = await listTicket({
    slug: `sol-above-${strike.toFixed(2).replace('.', '-')}-${day}-${hhmm.replace(':', '')}`, lane: 'price', category: 'Crypto',
    title: `SOL above ${label} at ${hhmm} UTC`, yes_means: `SOL is above ${label}`, no_means: `SOL is ${label} or lower`,
    rule_text: `Yes if the Pyth SOL/USD price (feed ${FEEDS.SOL}, the sponsored on-chain price account ${pushFeedPda(FEEDS.SOL).toBase58()}) as read on chain when the ticket is settled, with a publish time from ${day} ${hhmm} UTC to 180 seconds after it, is strictly above ${strike.toFixed(2)} USD. No if it is ${strike.toFixed(2)} or lower. Anyone can settle it on chain with ticket_oracle inside that window (the Ticket keeper tries every 15 seconds), so the price used is the latest one published in the window at that moment. If no fully verified Pyth price is published in that window, the ticket is not resolved and every stake is refunded after 10 minutes.`,
    source_name: 'Pyth SOL/USD on Solana', source_url: `https://explorer.solana.com/address/${pushFeedPda(FEEDS.SOL).toBase58()}?cluster=devnet`,
    note: `Strike set from Pyth at listing: ${px.toFixed(4)}.`, commit_end: close, market_end: end, void_grace_secs: 600,
    price: { feedId: FEEDS.SOL, strikeRaw, expo: p.expo, above: true, maxDelaySecs: 180 },
  });
  return { listed: t.slug };
}
export const solPushAccount = () => pushFeedPda(FEEDS.SOL) as PublicKey;
