import { verifyPollarToken } from '@/lib/server/pollar';
import { upsertFromPollar, welcomeFund } from '@/lib/server/users';
import { createSession } from '@/lib/server/session';
import { ok, fail, sameOrigin, handle } from '@/lib/server/api';
import { mirrorAuthUser } from '@/lib/server/supabase';
import { q } from '@/lib/server/db';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403);
  return handle(async () => {
    const body = await req.json().catch(() => null);
    const accessToken = typeof body?.accessToken === 'string' ? body.accessToken : '';
    if (!accessToken || accessToken.length > 8000) return fail('Sign in did not finish. Try again.', 400);
    let v;
    try { v = await verifyPollarToken(accessToken); } catch { return fail('We could not confirm your sign in. Try again.', 401); }
    const hint = typeof body?.solanaAddress === 'string' ? body.solanaAddress.slice(0, 64) : null;
    const userId = await upsertFromPollar(v, hint);
    await createSession(userId);
    // Supabase Auth keeps an identity record for every Pollar user. Our cookie session stays the gate.
    mirrorAuthUser(v.userId, v.profile?.email ?? null, v.profile?.name ?? null)
      .then((sid) => (sid ? q('update users set supabase_user_id = $2 where id = $1 and supabase_user_id is distinct from $2', [userId, sid]) : null))
      .catch(() => {});
    let funded = false;
    try { funded = !!(await welcomeFund(userId)); } catch (e) { console.error('welcome fund', String(e).slice(0, 300)); }
    return ok({ ok: true, funded });
  });
}
