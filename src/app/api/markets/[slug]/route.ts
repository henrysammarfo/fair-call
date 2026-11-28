import { ok, fail, handle } from '@/lib/server/api';
import { getMarket, latestVerdict, priceHistory } from '@/lib/server/markets';
import { explorer, explorerAddr, marketState, PROGRAM_ID } from '@/lib/server/chain';
export const runtime = 'nodejs';
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  return handle(async () => {
    const { slug } = await ctx.params;
    const m = await getMarket(slug);
    if (!m) return fail('That question does not exist.', 404);
    const [verdict, history, st] = await Promise.all([latestVerdict(m.id), priceHistory(m.id), m.market_pda ? marketState(m.market_pda).catch(() => null) : null]);
    return ok({ market: { ...m, pool_yes: st ? st.yesPool.toString() : null, pool_no: st ? st.noPool.toString() : null }, onchain: st ? { status: st.status, agree: st.agree, ruleHash: st.ruleHash, evidenceHash: st.evidenceHash, votesHash: st.votesHash } : null, history, verdict, links: { program: explorerAddr(PROGRAM_ID.toBase58()), account: m.market_pda && explorerAddr(m.market_pda), lock: m.lock_sig && explorer(m.lock_sig), create: m.create_sig && explorer(m.create_sig), memo: verdict?.memo_sig && explorer(verdict.memo_sig), resolve: verdict?.resolve_sig && explorer(verdict.resolve_sig) } });
  });
}
