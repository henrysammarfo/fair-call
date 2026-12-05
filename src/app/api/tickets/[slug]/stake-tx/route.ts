import { PublicKey } from '@solana/web3.js';
import { withUser, ok, fail } from '@/lib/server/api';
import { q } from '@/lib/server/db';
import { stakeTxForWallet } from '@/lib/server/ticket/service';
export const runtime = 'nodejs';
/** Solflare stake: returns an unsigned transaction for the signed-in wallet to sign and pay for. */
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return withUser(req, async (u) => {
    const { slug } = await params;
    const b = await req.json().catch(() => null);
    const side = b?.side === 'yes' || b?.side === 'no' ? b.side : null;
    const micro = Number.isSafeInteger(b?.amountMicro) ? BigInt(b.amountMicro) : null;
    if (!side || micro === null) return fail('Pick Yes or No and an amount.');
    const w = (await q<{ wallet_login: string | null }>('select wallet_login from users where id = $1', [u.id]))[0]?.wallet_login;
    if (!w) return fail('Sign in with Solflare to sign with your own wallet.');
    return ok({ tx: await stakeTxForWallet(slug, new PublicKey(w), side, micro) });
  }, { write: true });
}
