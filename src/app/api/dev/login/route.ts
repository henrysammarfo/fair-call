import { ok, fail, handle } from '@/lib/server/api';
import { upsertFromPollar, welcomeFund } from '@/lib/server/users';
import { createSession } from '@/lib/server/session';
export const runtime = 'nodejs';
// Local testing and seeding only. Off unless FC_DEV_LOGIN=1 in a local dev server. Always off on Vercel and in production builds.
export async function POST(req: Request) {
  if (process.env.FC_DEV_LOGIN !== '1' || process.env.VERCEL || process.env.NODE_ENV === 'production') return fail('Not found.', 404);
  return handle(async () => {
    const b = await req.json().catch(() => ({}));
    const id = 'dev-' + String(b?.who ?? 'tester').replace(/[^a-z0-9]/gi, '').slice(0, 20);
    const userId = await upsertFromPollar({ userId: id, profile: { email: `${id}@example.test`, name: b?.name ?? 'Test Player' }, authProvider: 'email' }, null);
    await createSession(userId);
    await welcomeFund(userId);
    return ok({ ok: true });
  });
}
