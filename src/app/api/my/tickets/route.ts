import { withUser, ok } from '@/lib/server/api';
import { q } from '@/lib/server/db';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  return withUser(req, async (u) => {
    const rows = await q(`select t.slug, t.title, t.category, t.lane, t.status, t.outcome, t.commit_end, t.market_end, t.evidence_url, t.observed,
        s.side, sum(s.amount)::text staked, min(s.created_at) first_at, array_agg(s.sig) sigs,
        (select row_to_json(p) from (select kind, amount::text, sig from payouts where ticket_id = t.id and user_id = $1 limit 1) p) payout
      from stakes s join tickets t on t.id = s.ticket_id where s.user_id = $1 group by t.id, s.side order by min(s.created_at) desc limit 100`, [u.id]);
    return ok({ tickets: rows });
  });
}
