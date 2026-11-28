import { withUser, ok, fail } from '@/lib/server/api';
import { trade } from '@/lib/server/markets';
import { explorer, MICRO } from '@/lib/server/chain';
export const runtime = 'nodejs';
export const maxDuration = 60;
export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  return withUser(req, async (u) => {
    const { slug } = await ctx.params;
    const b = await req.json().catch(() => null);
    const side = b?.side === 'yes' || b?.side === 'no' ? b.side : null;
    const action = b?.action === 'sell' ? 'sell' : 'buy';
    const amount = Number(b?.amount);
    if (!side) return fail('Pick Yes or No.');
    if (action === 'buy' && (!Number.isFinite(amount) || amount < 1 || amount > 1000)) return fail('Enter an amount from 1 to 1,000.');
    const micro = action === 'buy' ? BigInt(Math.round(amount * 100)) * BigInt(MICRO / 100) : 0n;
    const r = await trade(u.id, slug, side, action, micro);
    return ok({ ...r, link: explorer(r.sig) });
  }, { write: true });
}
