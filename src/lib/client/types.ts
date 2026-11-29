export type Market = {
  id: string; slug: string; question: string; category: string; yes_means: string; no_means: string;
  sources: { name: string; url: string }[]; unclear_rule: string; deadline: string; rule_hash: string;
  lock_sig: string | null; market_pda: string | null; create_sig: string | null;
  status: 'open' | 'deciding' | 'settled' | 'review'; outcome: 'yes' | 'no' | null; price_yes_bps: number; pool_yes?: string | null; pool_no?: string | null;
  volume_micro: string; traders: number; is_example: boolean; created_at: string;
  faces?: { a: string; n: string }[];
  token?: 'USDC' | 'FCALL';
};
export type Evidence = { n: number; url: string; title: string; hash: string; fetched_at: string; excerpt: string; flagged: boolean };
export type Vote = { referee: string; model: string; answer: 'yes' | 'no' | 'unclear'; reason: string; quotes: { n: number; text: string; found: boolean }[]; counted: boolean; ms?: number; checkMs?: number; error?: string };
export type Verdict = { id: string; status: 'running' | 'decided' | 'review' | 'failed'; outcome: 'yes' | 'no' | null; evidence: Evidence[] | null; votes: Vote[] | null; summary: string | null; memo_sig: string | null; resolve_sig: string | null; trace?: TraceStep[] | null; started_at: string; finished_at: string | null };
export type TraceStep = { step: 'read' | 'referee' | 'check' | 'solana'; label: string; start: number; ms: number; ok: boolean; note?: string };
export type MarketDetail = { market: Market; verdict: Verdict | null; history: { t: string; p: number }[]; links: { lock: string | null; create: string | null; memo: string | null; resolve: string | null } };
export type MarketList = { rows: Market[]; total: number; page: number; per: number };
export type Position = { market: Market; yes: string; no: string; paid: string; gotBack: string; claimed: { amount: string; sig: string } | null };
export type RuleCard = { question: string; yes_means: string; no_means: string; sources: { name: string; url: string }[]; unclear_rule: string; category: string; flags: { words: string; why: string; better: string }[]; token?: 'USDC' | 'FCALL' };
export const CATEGORIES = ['All', 'Money', 'Tech', 'Sport', 'World', 'Weather', 'Culture'] as const;
