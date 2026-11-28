import { ok, fail, handle } from '@/lib/server/api';
import { upsertFromPollar, welcomeFund } from '@/lib/server/users';
import { createSession } from '@/lib/server/session';
import { isAdmin } from '@/lib/server/admin';
export const runtime = 'nodejs';
// Test players for seeding and end to end tests. Works in a local dev server with FC_DEV_LOGIN=1, or for an
// operator holding FC_ADMIN_TOKEN while that is set (only during launch). Otherwise it does not exist.
export async function POST(req: Request) {
  const local = process.env.FC_DEV_LOGIN === '1' && !process.env.VERCEL && process.env.NODE_ENV !== 'production';
  if (!local && !isAdmin(req)) return fail('Not found.', 404);
  return handle(async () => {
    const b = await req.json().catch(() => ({}));
    const id = 'dev-' + String(b?.who ?? 'tester').replace(/[^a-z0-9]/gi, '').slice(0, 20);
    const userId = await upsertFromPollar({ userId: id, profile: { email: `${id}@example.test`, name: b?.name ?? 'Test Player' }, authProvider: 'email' }, null);
    await createSession(userId);
    await welcomeFund(userId);
    return ok({ ok: true });
  });
}
