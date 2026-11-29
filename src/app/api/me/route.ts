import { resolveAvatar } from '@/lib/avatars';
import { PublicKey } from '@solana/web3.js';
import { ok, handle } from '@/lib/server/api';
import { currentUser } from '@/lib/server/session';
import { q } from '@/lib/server/db';
import { tokenBalance, fcallMint } from '@/lib/server/chain';
import { welcomeFund } from '@/lib/server/users';
export const runtime = 'nodejs';
export async function GET() {
  return handle(async () => {
    const u = await currentUser();
    if (!u) return ok({ signedIn: false });
    const [bal, pollarBal, moves, fcall] = await Promise.all([
      tokenBalance(new PublicKey(u.seat_pubkey)),
      u.pollar_wallet_solana ? tokenBalance(new PublicKey(u.pollar_wallet_solana)) : Promise.resolve(null),
      q('select kind, amount::text, sig, created_at from money_moves where user_id = $1 order by created_at desc limit 20', [u.id]),
      tokenBalance(new PublicKey(u.seat_pubkey), fcallMint()),
    ]);
    if (bal === 0n) welcomeFund(u.id).catch(() => {});
    return ok({ signedIn: true, user: { id: u.id, email: u.email, name: u.display_name, provider: u.auth_provider, since: u.created_at, seat: u.seat_pubkey, pollarWallet: u.pollar_wallet_solana, avatar: resolveAvatar(u.avatar, u.photo_url, u.id), hasPhoto: !!u.photo_url, avatarChoice: u.avatar },
      balance: bal.toString(), fcall: fcall.toString(), pollarBalance: pollarBal === null ? null : pollarBal.toString(), moves });
  });
}
