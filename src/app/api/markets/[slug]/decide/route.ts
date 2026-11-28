import { ok, fail, handle, sameOrigin } from '@/lib/server/api';
import { decide } from '@/lib/server/markets';
export const runtime = 'nodejs';
export const maxDuration = 120;
// Anyone may ask the referee to start once the deadline passed. It runs at most once at a time.
export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403);
  return handle(async () => ok(await decide((await ctx.params).slug)));
}
