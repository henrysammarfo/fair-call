import { withUser, ok, fail } from '@/lib/server/api';
import { seatOf } from '@/lib/server/users';
import { ticketBySlug, collectForSeat } from '@/lib/server/ticket/service';
export const runtime = 'nodejs';
export const maxDuration = 60;
/** Collect winnings or a refund to this account's ticket wallet. The keeper also does this on its own. */
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return withUser(req, async (u) => {
    const { slug } = await params;
    const t = await ticketBySlug(slug); if (!t?.bet_vault) return fail('That ticket does not exist.', 404);
    const r = await collectForSeat(u.id, t, await seatOf(u.id));
    return ok({ ok: true, result: r ? { kind: r.kind, sig: r.sig, amount: r.amount.toString() } : null });
  }, { write: true });
}
