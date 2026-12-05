export type Lane = 'price' | 'official' | 'combo';
export type Ticket = {
  id: string; slug: string; lane: Lane; category: string; title: string; yesMeans: string; noMeans: string; rule: string; ruleHash: string;
  source: { name: string; url: string }; note: string | null; closesAt: string; resolvesAt: string; voidGraceSecs: number;
  status: 'listing' | 'open' | 'live' | 'refunding' | 'resolved' | 'settled' | 'voided' | 'failed'; outcome: 'yes' | 'no' | null;
  evidenceUrl: string | null; evidenceHash: string | null; observed: string | null; featured: boolean;
  yesBps: number; pot: string; yesTotal: string; noTotal: string; bettors: number; houseSeed: string | null;
  betVault: string | null; rulePda: string | null; market: string | null; priceBps: number | null; strike: number | null; above: boolean | null;
  legs: { a: string; b: string; sideA: number; sideB: number } | null;
  collateralMint: string;
  sigs: { create: string | null; seed: string | null; launch: string | null; resolve: string | null; settle: string | null; void: string | null };
};
export type VaultState = { launched: boolean; settled: boolean; voided: boolean; refunding: boolean; winningSide: number; payoutPool: string; commitEndTs: number; marketEndTs: number };
export type StakeReceipt = { side: 'yes' | 'no'; amount: string; sig: string };
export type TicketDetail = { ticket: Ticket; legs: { slug: string; title: string; id: string; status: string; outcome: 'yes' | 'no' | null; side: number | null }[]; mine: { wallet: string; yes: string; no: string; paid: { kind: string; amount: string; sig: string } | null }[]; myStakes?: StakeReceipt[]; vault: VaultState | null };
export type MyTicket = { slug: string; title: string; category: string; lane: Lane; status: Ticket['status']; outcome: 'yes' | 'no' | null; commit_end: string; market_end: string; evidence_url: string | null; observed: string | null; side: 'yes' | 'no'; staked: string; first_at: string; sigs: string[]; payout: { kind: 'claim' | 'refund'; amount: string; sig: string } | null };
export const FILTERS = ['All', 'Crypto', 'Prints', 'Rates', 'Esports', 'Combo'] as const;
/** People who staked, not counting the 1 + 1 house seed every ticket starts with (one wallet, both sides). */
export const people = (t: Ticket) => Math.max(0, t.bettors - (t.houseSeed && t.houseSeed !== '0' ? 1 : 0));
export const explorer = (k: 'tx' | 'address', v: string) => `https://explorer.solana.com/${k}/${v}?cluster=devnet`;

/* ---------- Fair Call view model ----------
 * Ticket keeps Fair Call's UI exactly, so its components (MarketTicket, MarketCard, RuleCardView, the market page)
 * still read Fair Call's Market shape. toMarket() maps a live Ticket onto it; nothing here is invented:
 * every field comes from the Ticket API (vault totals, rule, source, sigs). */
export type Market = {
  id: string; slug: string; question: string; category: string; yes_means: string; no_means: string;
  sources: { name: string; url: string }[]; unclear_rule: string; deadline: string; rule_hash: string;
  lock_sig: string | null; market_pda: string | null; create_sig: string | null;
  status: 'open' | 'deciding' | 'settled' | 'review'; outcome: 'yes' | 'no' | null; price_yes_bps: number; pool_yes?: string | null; pool_no?: string | null;
  volume_micro: string; traders: number; is_example: boolean; created_at: string;
  faces?: { a: string; n: string }[];
  token?: 'USDC';
  ticket: Ticket;
};
export type MarketList = { rows: Market[]; total: number; page: number; per: number };
export type TraceStep = { step: 'read' | 'referee' | 'check' | 'solana'; label: string; start: number; ms: number; ok: boolean; note?: string };
export const CATEGORIES = ['All', 'Crypto', 'Prints', 'Rates', 'Esports', 'Combo'] as const;
const mapStatus = (s: Ticket['status']): Market['status'] =>
  s === 'open' || s === 'listing' ? 'open' : s === 'live' ? 'deciding' : s === 'resolved' || s === 'settled' ? 'settled' : 'review';
export function toMarket(t: Ticket): Market {
  const seed = BigInt(t.houseSeed && t.houseSeed !== '0' ? t.houseSeed : '0') * 2n;
  const vol = BigInt(t.pot || '0') - seed;
  return {
    id: t.id, slug: t.slug, question: t.title, category: t.category, yes_means: t.yesMeans, no_means: t.noMeans,
    sources: [t.source], unclear_rule: t.rule, deadline: t.closesAt, rule_hash: t.ruleHash,
    lock_sig: t.sigs.create, market_pda: t.betVault, create_sig: t.sigs.create,
    status: mapStatus(t.status), outcome: t.outcome, price_yes_bps: t.yesBps, pool_yes: t.yesTotal, pool_no: t.noTotal,
    volume_micro: (vol > 0n ? vol : 0n).toString(), traders: people(t), is_example: false, created_at: t.closesAt, faces: [], token: 'USDC', ticket: t,
  };
}
/** Fair Call's list filters, done on the live ticket list: open = staking now, closing = waiting for the result, settled = done. */
export function listOf(tickets: Ticket[] | undefined, status: string, category = 'All', q = ''): MarketList | undefined {
  if (!tickets) return undefined;
  const want = status === 'closing' || status === 'deciding' ? ['deciding'] : status === 'settled' ? ['settled', 'review'] : ['open'];
  const rows = tickets.map(toMarket).filter((m) => want.includes(m.status) && (category === 'All' || m.category === category) && (!q || m.question.toLowerCase().includes(q.toLowerCase())));
  // Same order as Fair Call's list: open by money in play, then newest; finished by most recent result.
  rows.sort((x, y) => (status === 'settled' ? +new Date(y.deadline) - +new Date(x.deadline) : Number(y.volume_micro) - Number(x.volume_micro) || +new Date(y.deadline) - +new Date(x.deadline)));
  return { rows, total: rows.length, page: 1, per: Math.max(rows.length, 1) };
}
