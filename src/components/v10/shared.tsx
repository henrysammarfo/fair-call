'use client';
import type { TraceStep, Market } from '@/lib/client/types';
export type ProofRow = { summary: string | null; slug: string; question: string; category?: string; outcome: string | null; status: string; sig: string | null; links: { resolve: string | null; memo: string | null; lock: string | null }; trace: TraceStep[] | null; finished_at: string | null };
export type ProofData = { rows: ProofRow[]; stats: { markets: string; verdicts: string; locks: string } };
export const ease = [0.23, 1, 0.32, 1] as const;
/* One painted "image" per topic, so cards are image-first (Viktor/Grainient) without stock photos. */
export const CAT_ART: Record<string, string> = {
  Money: 'radial-gradient(80% 90% at 20% 10%, #ffb25c, transparent 60%), radial-gradient(70% 80% at 90% 90%, #c2410c, transparent 60%), #2a1406',
  Tech: 'radial-gradient(80% 90% at 80% 0%, #7aa7ff, transparent 60%), radial-gradient(70% 80% at 0% 100%, #1d2fb0, transparent 60%), #070b24',
  Sport: 'radial-gradient(80% 90% at 10% 0%, #8ef0a8, transparent 60%), radial-gradient(70% 80% at 100% 100%, #0b6b45, transparent 60%), #04170f',
  World: 'radial-gradient(80% 90% at 90% 10%, #c9a6ff, transparent 60%), radial-gradient(70% 80% at 0% 100%, #5b21b6, transparent 60%), #120826',
  Weather: 'radial-gradient(80% 90% at 30% 0%, #9be7ff, transparent 60%), radial-gradient(70% 80% at 100% 100%, #0e7490, transparent 60%), #04161d',
  Culture: 'radial-gradient(80% 90% at 70% 0%, #ff9ccf, transparent 60%), radial-gradient(70% 80% at 0% 100%, #be185d, transparent 60%), #22061a',
};
/* Ticket topics reuse Fair Call's painted stages one to one. */
const ALIAS: Record<string, string> = { Crypto: 'Money', Prints: 'Tech', Rates: 'World', Esports: 'Sport', Combo: 'Culture' };
export const art = (c: string) => CAT_ART[ALIAS[c] ?? c] ?? CAT_ART.Tech;
export const chance = (m: Market) => Math.round((m.price_yes_bps ?? 5000) / 100);
export const word = (o: string | null) => (o === 'yes' ? 'YES' : o === 'no' ? 'NO' : 'REFUND');
export function traceTotal(t: TraceStep[] | null | undefined) { if (!t?.length) return 0; return Math.max(...t.map((s) => s.start + s.ms)); }
