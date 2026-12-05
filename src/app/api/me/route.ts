import { resolveAvatar } from '@/lib/avatars';
import { PublicKey } from '@solana/web3.js';
import { getAccount } from '@solana/spl-token';
import { ok, handle } from '@/lib/server/api';
import { currentUser } from '@/lib/server/session';
import { q, one } from '@/lib/server/db';
import { conn } from '@/lib/server/chain';
import { musdcAta } from '@/lib/server/ticket/pm';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const usdc = (owner: string) => getAccount(conn(), musdcAta(new PublicKey(owner))).then((a) => a.amount).catch(() => 0n);
export async function GET() {
  return handle(async () => {
    const u = await currentUser();
    if (!u) return ok({ signedIn: false });
    const extra = await one<{ wallet_login: string | null; practice_funded_at: string | null }>('select wallet_login, practice_funded_at from users where id = $1', [u.id]);
    const wallet = extra?.wallet_login ?? null;
    const [seatBal, walletBal, walletSol, sessions, moves] = await Promise.all([
      usdc(u.seat_pubkey), wallet ? usdc(wallet) : Promise.resolve(null), wallet ? conn().getBalance(new PublicKey(wallet)).catch(() => 0) : Promise.resolve(null),
      one<{ n: string }>(`select count(*)::text n from sessions where user_id = $1 and revoked_at is null and expires_at > now()`, [u.id]),
      q('select kind, amount::text, sig, created_at from money_moves where user_id = $1 order by created_at desc limit 10', [u.id]),
    ]);
    const balance = wallet ? walletBal! : seatBal;
    return ok({ signedIn: true, user: { id: u.id, email: u.email, name: u.display_name, provider: u.auth_provider, since: u.created_at, seat: u.seat_pubkey, wallet, pollarWallet: u.pollar_wallet_solana, avatar: resolveAvatar(u.avatar, u.photo_url, u.id), hasPhoto: !!u.photo_url, avatarChoice: u.avatar },
      signsWith: wallet ? 'solflare' : 'ticket-wallet', balance: balance.toString(), seatBalance: seatBal.toString(), walletSol, practiceFunded: !!extra?.practice_funded_at, activeSessions: Number(sessions?.n ?? 1), moves });
  });
}
