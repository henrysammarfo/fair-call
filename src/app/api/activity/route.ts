import { ok, handle } from '@/lib/server/api';
import { q } from '@/lib/server/db';
import { tokenOf } from '@/lib/server/chain';
export const runtime = 'nodejs';
// Public live feed: the latest bets, with first names only.
export async function GET() {
  return handle(async () => ok({ rows: await q(
    `select t.side, t.action, (case when t.action = 'buy' then t.amount_in else t.amount_out end)::text amount, t.created_at,
            split_part(coalesce(u.display_name, 'Someone'), ' ', 1) who, coalesce(u.avatar, 'u:' || u.photo_url, 's:' || substr(md5(u.id::text), 1, 10)) face, m.slug, m.question, m.category, m.mint
       from trades t join markets m on m.id = t.market_id left join users u on u.id = t.user_id
      order by t.created_at desc limit 24`).then((rows) => rows.map((r) => ({ ...r, mint: undefined, token: tokenOf(r.mint as string | null) }))) }));
}
