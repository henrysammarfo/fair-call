import { withUser, ok } from '@/lib/server/api';
import { markSeen } from '@/lib/server/wins';
export const runtime = 'nodejs';
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withUser(req, async (u) => ok({ seen: await markSeen(u.id, (await ctx.params).id) }), { write: true });
}
