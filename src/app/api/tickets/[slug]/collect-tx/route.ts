import { PublicKey } from '@solana/web3.js';
import { withUser, ok, fail } from '@/lib/server/api';
import { q } from '@/lib/server/db';
import { ticketBySlug, payoutTxForWallet } from '@/lib/server/ticket/service';
export const runtime = 'nodejs';
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return withUser(req, async (u) => {
    const { slug } = await params;
    const t = await ticketBySlug(slug); if (!t?.bet_vault) return fail('That ticket does not exist.', 404);
    const w = (await q<{ wallet_login: string | null }>('select wallet_login from users where id = $1', [u.id]))[0]?.wallet_login;
    if (!w) return fail('Sign in with Solflare first.');
    return ok(await payoutTxForWallet(t, new PublicKey(w)));
  }, { write: true });
}
