import { ok, fail, handle } from '@/lib/server/api';
import { env } from '@/lib/server/env';
import { runKeeper } from '@/lib/server/ticket/service';
import { autoListSol } from '@/lib/server/ticket/inventory';
import { allow, clientIp } from '@/lib/server/rate';
import { timingSafeEqual, createHash } from 'node:crypto';
export const runtime = 'nodejs';
export const maxDuration = 300;
const same = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
/** Moves tickets along. Vercel Cron and the box keeper call it with the cron secret; anyone may nudge it once a minute (every step it takes is permissionless on chain or idempotent). */
export async function GET(req: Request) {
  return handle(async () => {
    const auth = req.headers.get('authorization') || '';
    const trusted = auth.startsWith('Bearer ') && same(auth.slice(7), env.cronSecret);
    if (!trusted && !(await allow('keeper', 'public', 1, 60))) return fail('The keeper just ran. Try again in a minute.', 429);
    if (!trusted) await allow('keeper-ip', await clientIp(), 5, 600);
    const listed = trusted ? await autoListSol().catch((e) => ({ error: String(e).slice(0, 200) })) : null;
    const actions = await runKeeper(trusted ? 'cron' : 'public');
    return ok({ ok: true, listed, actions });
  });
}
