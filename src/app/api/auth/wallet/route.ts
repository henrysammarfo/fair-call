import { PublicKey, Keypair } from '@solana/web3.js';
import { ok, fail, handle, sameOrigin } from '@/lib/server/api';
import { q, one } from '@/lib/server/db';
import { createSession } from '@/lib/server/session';
import { isAdmin } from '@/lib/server/admin';
import { seal } from '@/lib/server/crypto';
import { walletMessage, verifyWalletSig } from '@/lib/server/wallet-auth';
export const runtime = 'nodejs';
/** Step 2: check the signature, use up the nonce, then open a session (cookie, httpOnly, 30 days, revocable). */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403);
  return handle(async () => {
    const b = await req.json().catch(() => null);
    const pubkey = String(b?.pubkey ?? ''), nonce = String(b?.nonce ?? ''), signature = String(b?.signature ?? '');
    if (!/^[0-9a-f]{32}$/.test(nonce) || signature.length > 120) return fail('Sign in did not finish. Try again.');
    try { new PublicKey(pubkey); } catch { return fail('That wallet address is not valid.'); }
    const n = await one<{ nonce: string }>(`update wallet_nonces set used_at = now() where nonce = $1 and pubkey = $2 and used_at is null and created_at > now() - interval '5 minutes' returning nonce`, [nonce, pubkey]);
    if (!n) return fail('That sign-in request expired. Try again.', 401);
    let good = false; try { good = verifyWalletSig(pubkey, walletMessage(new URL(req.url).host, pubkey, nonce), signature); } catch { good = false; }
    if (!good) return fail('We could not confirm that signature.', 401);
    let user = await one<{ id: string }>('select id from users where wallet_login = $1', [pubkey]);
    if (!user) {
      const seat = Keypair.generate();
      user = await one<{ id: string }>(`insert into users (wallet_login, auth_provider, display_name, seat_pubkey, seat_secret_enc) values ($1, 'solflare', $2, $3, $4) on conflict (wallet_login) do update set last_seen_at = now() returning id`,
        [pubkey, `${pubkey.slice(0, 4)}…${pubkey.slice(-4)}`, seat.publicKey.toBase58(), seal(seat.secretKey, 'seat:' + seat.publicKey.toBase58())]);
    } else await q('update users set last_seen_at = now() where id = $1', [user.id]);
    if (req.headers.get('x-test-account') === '1' && isAdmin(req)) await q('update users set is_test = true where id = $1', [user!.id]);
    await createSession(user!.id);
    return ok({ ok: true });
  });
}
