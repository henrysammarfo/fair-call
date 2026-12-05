import { withUser, ok, fail } from '@/lib/server/api';
import { fundPractice } from '@/lib/server/ticket/service';
import { allow, clientIp } from '@/lib/server/rate';
export const runtime = 'nodejs';
export const maxDuration = 60;
/** $25 of Circle devnet USDC from the Ticket treasury, once per account. */
export async function POST(req: Request) {
  return withUser(req, async (u) => {
    if (!(await allow('practice', await clientIp(), 6, 3600))) return fail('Too many requests. Try again later.', 429);
    const sig = await fundPractice(u.id);
    if (!sig) return fail('This account already received its $25 of practice USDC.', 409);
    return ok({ ok: true, sig, source: 'ticket' });
  }, { write: true });
}
