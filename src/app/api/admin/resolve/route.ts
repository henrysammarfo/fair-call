import { ok, fail, handle } from '@/lib/server/api';
import { isAdmin } from '@/lib/server/admin';
import { resolveOfficial } from '@/lib/server/ticket/service';
export const runtime = 'nodejs';
export const maxDuration = 60;
/** Attester resolves an official-source ticket from its official page. The page hash goes on chain. */
export async function POST(req: Request) {
  if (!isAdmin(req)) return fail('Not found.', 404);
  return handle(async () => {
    const b = await req.json().catch(() => ({}));
    if (b?.side !== 'yes' && b?.side !== 'no') return fail('side must be yes or no');
    return ok(await resolveOfficial(String(b.slug), b.side, String(b.evidenceUrl), String(b.observed ?? '')));
  });
}
