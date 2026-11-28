import { endSession } from '@/lib/server/session';
import { ok, fail, sameOrigin } from '@/lib/server/api';
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403);
  await endSession();
  return ok({ ok: true });
}
