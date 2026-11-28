import { ok, fail, handle } from '@/lib/server/api';
import { getMarket, latestVerdict, priceHistory } from '@/lib/server/markets';
import { explorer } from '@/lib/server/chain';
export const runtime = 'nodejs';
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  return handle(async () => {
    const { slug } = await ctx.params;
    const m = await getMarket(slug);
    if (!m) return fail('That question does not exist.', 404);
    const [verdict, history] = await Promise.all([latestVerdict(m.id), priceHistory(m.id)]);
    return ok({ market: m, verdict, history, links: { lock: m.lock_sig && explorer(m.lock_sig), create: m.create_sig && explorer(m.create_sig), memo: verdict?.memo_sig && explorer(verdict.memo_sig), resolve: verdict?.resolve_sig && explorer(verdict.resolve_sig) } });
  });
}
