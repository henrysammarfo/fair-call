import type { Verdict } from '@/lib/client/types';
import type { CircuitData } from './RefereeCircuit';

const clean = (t: string) => t.replace(/[#*_`>|]+/g, ' ').replace(/\s+/g, ' ').trim();
const shortModel = (m?: string) => (m ?? '').split('/').pop()?.split('-').slice(0, 2).join('-') ?? '';

/** Real verdict data → circuit props. */
export function circuitFromVerdict(v: Verdict, links: { resolve: string | null; memo: string | null }): CircuitData | null {
  if (!v.votes?.length) return null;
  const pages = (v.evidence ?? []).filter((e) => !e.flagged);
  return {
    sources: (pages.length ? pages : v.evidence ?? []).map((e) => ({ title: (e.title || e.url).split(/[|–-]/)[0].trim() || e.url, hash: e.hash })),
    referees: v.votes.map((x) => {
      const q = x.quotes.find((qq) => qq.found) ?? x.quotes[0];
      return { name: x.referee, meta: shortModel(x.model), vote: x.answer, quote: q ? clean(q.text).slice(0, 140) : undefined, found: x.quotes.some((qq) => qq.found), page: q?.n };
    }),
    outcome: v.outcome ?? 'refund',
    agree: v.outcome ? v.votes.filter((x) => x.counted && x.answer === v.outcome).length : Math.max(v.votes.filter((x) => x.counted && x.answer === 'yes').length, v.votes.filter((x) => x.counted && x.answer === 'no').length),
    receipt: v.resolve_sig || v.memo_sig ? { sig: (v.resolve_sig ?? v.memo_sig)!, href: links.resolve ?? links.memo } : null,
  };
}
