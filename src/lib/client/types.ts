export type Lane = 'price' | 'official' | 'combo';
export type Ticket = {
  id: string; slug: string; lane: Lane; category: string; title: string; yesMeans: string; noMeans: string; rule: string; ruleHash: string;
  source: { name: string; url: string }; note: string | null; closesAt: string; resolvesAt: string; voidGraceSecs: number;
  status: 'listing' | 'open' | 'live' | 'refunding' | 'resolved' | 'settled' | 'voided' | 'failed'; outcome: 'yes' | 'no' | null;
  evidenceUrl: string | null; evidenceHash: string | null; observed: string | null; featured: boolean;
  yesBps: number; pot: string; yesTotal: string; noTotal: string; bettors: number; houseSeed: string | null;
  betVault: string | null; rulePda: string | null; market: string | null; priceBps: number | null; strike: number | null; above: boolean | null;
  legs: { a: string; b: string; sideA: number; sideB: number } | null;
  sigs: { create: string | null; seed: string | null; launch: string | null; resolve: string | null; settle: string | null; void: string | null };
};
export type VaultState = { launched: boolean; settled: boolean; voided: boolean; refunding: boolean; winningSide: number; payoutPool: string; commitEndTs: number; marketEndTs: number };
export type TicketDetail = { ticket: Ticket; legs: { slug: string; title: string; id: string; status: string; outcome: 'yes' | 'no' | null; side: number | null }[]; mine: { wallet: string; yes: string; no: string; paid: { kind: string; amount: string; sig: string } | null }[]; vault: VaultState | null };
export type MyTicket = { slug: string; title: string; category: string; lane: Lane; status: Ticket['status']; outcome: 'yes' | 'no' | null; commit_end: string; market_end: string; evidence_url: string | null; observed: string | null; side: 'yes' | 'no'; staked: string; first_at: string; sigs: string[]; payout: { kind: 'claim' | 'refund'; amount: string; sig: string } | null };
export const FILTERS = ['All', 'Crypto', 'Prints', 'Rates', 'Esports', 'Combo'] as const;
/** People who staked, not counting the 1 + 1 house seed every ticket starts with (one wallet, both sides). */
export const people = (t: Ticket) => Math.max(0, t.bettors - (t.houseSeed && t.houseSeed !== '0' ? 1 : 0));
export const explorer = (k: 'tx' | 'address', v: string) => `https://explorer.solana.com/${k}/${v}?cluster=devnet`;
