import { resolveAvatar } from '@/lib/avatars';
import { PublicKey } from '@solana/web3.js';
import { getAccount } from '@solana/spl-token';
import { ok, handle } from '@/lib/server/api';
import { currentUser } from '@/lib/server/session';
import { q, one } from '@/lib/server/db';
import { conn } from '@/lib/server/chain';
import { ataOf } from '@/lib/server/ticket/pm';
import { USDC_MINT, MUSDC_MINT } from '@/lib/server/ticket/oracle';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const balOf = (mint: typeof USDC_MINT, owner: string) => getAccount(conn(), ataOf(mint, new PublicKey(owner))).then((a) => a.amount).catch(() => 0n);
export async function GET() {
  return handle(async () => {
    const u = await currentUser();
    if (!u) return ok({ signedIn: false });
    const extra = await one<{ wallet_login: string | null; welcome_usdc_at: string | null }>('select wallet_login, welcome_usdc_at from users where id = $1', [u.id]);
    const wallet = extra?.wallet_login ?? null;
    const [seatBal, walletBal, seatMusdc, walletMusdc, walletSol, sessions, moves] = await Promise.all([
      balOf(USDC_MINT, u.seat_pubkey),
      wallet ? balOf(USDC_MINT, wallet) : Promise.resolve(null),
      balOf(MUSDC_MINT, u.seat_pubkey),
      wallet ? balOf(MUSDC_MINT, wallet) : Promise.resolve(0n),
      wallet ? conn().getBalance(new PublicKey(wallet)).catch(() => 0) : Promise.resolve(null),
      one<{ n: string }>(`select count(*)::text n from sessions where user_id = $1 and revoked_at is null and expires_at > now()`, [u.id]),
      q('select kind, amount::text, sig, created_at from money_moves where user_id = $1 order by created_at desc limit 10', [u.id]),
    ]);
    const balance = wallet ? walletBal! : seatBal;
    const musdcBalance = (wallet ? walletMusdc! : seatMusdc);
    return ok({ signedIn: true, user: { id: u.id, email: u.email, name: u.display_name, provider: u.auth_provider, since: u.created_at, seat: u.seat_pubkey, wallet, pollarWallet: u.pollar_wallet_solana, avatar: resolveAvatar(u.avatar, u.photo_url, u.id), hasPhoto: !!u.photo_url, avatarChoice: u.avatar },
      signsWith: wallet ? 'solflare' : 'ticket-wallet', balance: balance.toString(), seatBalance: seatBal.toString(), musdcBalance: musdcBalance.toString(), usdcMint: USDC_MINT.toBase58(), walletSol, practiceFunded: !!extra?.welcome_usdc_at, activeSessions: Number(sessions?.n ?? 1), moves });
  });
}
