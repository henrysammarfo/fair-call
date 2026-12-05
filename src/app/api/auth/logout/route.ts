import { endSession, endAllSessions } from '@/lib/server/session';
import { ok, fail, sameOrigin } from '@/lib/server/api';
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403);
  const b = await req.json().catch(() => ({}));
  if (b?.everywhere) await endAllSessions(); else await endSession();
  return ok({ ok: true });
}
