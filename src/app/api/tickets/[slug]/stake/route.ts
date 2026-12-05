import { withUser, ok, fail } from '@/lib/server/api';
import { stakeWithSeat, fundPractice } from '@/lib/server/ticket/service';
import { dropVaultCache } from '@/lib/server/ticket/read';
import { allow } from '@/lib/server/rate';
import { ticketBySlug } from '@/lib/server/ticket/service';
export const runtime = 'nodejs';
export const maxDuration = 60;
/** No-wallet stake: signed on the server with this account's own ticket wallet. */
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return withUser(req, async (u) => {
    const { slug } = await params;
    const b = await req.json().catch(() => null);
    const side = b?.side === 'yes' || b?.side === 'no' ? b.side : null;
    const micro = Number.isSafeInteger(b?.amountMicro) ? BigInt(b.amountMicro) : null;
    if (!side || micro === null) return fail('Pick Yes or No and an amount.');
    if (!(await allow('stake', u.id, 20, 600))) return fail('That is a lot of tickets. Wait a few minutes.', 429);
    await fundPractice(u.id).catch(() => null);
    const sig = await stakeWithSeat(u.id, slug, side, micro);
    const t = await ticketBySlug(slug); if (t?.bet_vault) dropVaultCache(t.bet_vault);
    return ok({ ok: true, sig });
  }, { write: true });
}
