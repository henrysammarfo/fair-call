import { withUser, ok } from '@/lib/server/api';
import { collect } from '@/lib/server/markets';
import { explorer } from '@/lib/server/chain';
export const runtime = 'nodejs';
export const maxDuration = 60;
export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  return withUser(req, async (u) => { const r = await collect(u.id, (await ctx.params).slug); return ok({ ...r, link: explorer(r.sig) }); }, { write: true });
}
