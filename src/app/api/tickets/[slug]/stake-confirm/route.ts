import { withUser, ok, fail } from '@/lib/server/api';
import { q } from '@/lib/server/db';
import { confirmWalletStake, ticketBySlug } from '@/lib/server/ticket/service';
import { dropVaultCache } from '@/lib/server/ticket/read';
export const runtime = 'nodejs';
export const maxDuration = 30;
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return withUser(req, async (u) => {
    const { slug } = await params;
    const b = await req.json().catch(() => null);
    const w = (await q<{ wallet_login: string | null }>('select wallet_login from users where id = $1', [u.id]))[0]?.wallet_login;
    if (!w) return fail('Sign in with Solflare first.');
    await confirmWalletStake(u.id, slug, w, String(b?.sig ?? ''));
    const t = await ticketBySlug(slug); if (t?.bet_vault) dropVaultCache(t.bet_vault);
    return ok({ ok: true });
  }, { write: true });
}
