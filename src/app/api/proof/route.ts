import { ok, handle } from '@/lib/server/api';
import { q } from '@/lib/server/db';
import { explorer } from '@/lib/server/chain';
export const runtime = 'nodejs';
// Public record: every verdict the referee has given, newest first, with chain receipts.
export async function GET(req: Request) {
  return handle(async () => {
    const page = Math.max(1, Number(new URL(req.url).searchParams.get('page') || 1) || 1);
    const per = 12;
    const rows = await q<{ slug: string; question: string; category: string; outcome: string | null; status: string; summary: string | null; memo_sig: string | null; resolve_sig: string | null; lock_sig: string | null; finished_at: string | null; rule_hash: string; is_example: boolean; trace: unknown }>(
      `select m.slug, m.question, m.category, v.outcome, v.status, v.summary, v.memo_sig, v.resolve_sig, m.lock_sig, v.finished_at, m.rule_hash, m.is_example, v.trace
         from verdicts v join markets m on m.id = v.market_id where v.status in ('decided','review')
        order by v.finished_at desc nulls last limit $1 offset $2`, [per + 1, (page - 1) * per]);
    const stats = await q<{ markets: string; verdicts: string; locks: string }>(
      `select (select count(*) from markets where market_pda is not null)::text markets, (select count(*) from verdicts where status in ('decided','review'))::text verdicts, (select count(*) from markets where lock_sig is not null)::text locks`);
    return ok({
      rows: rows.slice(0, per).map((r) => ({ ...r, sig: r.resolve_sig ?? r.memo_sig, links: { lock: r.lock_sig && explorer(r.lock_sig), memo: r.memo_sig && explorer(r.memo_sig), resolve: r.resolve_sig && explorer(r.resolve_sig) } })),
      more: rows.length > per, page, stats: stats[0],
    });
  });
}
