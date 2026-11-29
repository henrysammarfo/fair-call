import { PublicKey } from '@solana/web3.js';
import { withUser, ok, fail } from '@/lib/server/api';
import { seatOf } from '@/lib/server/users';
import { cashOut, tokenBalance, explorer, MICRO } from '@/lib/server/chain';
import { q } from '@/lib/server/db';
export const runtime = 'nodejs';
export const maxDuration = 60;
export async function POST(req: Request) {
  return withUser(req, async (u) => {
    if (!u.pollar_wallet_solana) return fail('Your Pollar wallet is not ready yet. Sign out and in again, or try later.');
    const b = await req.json().catch(() => null);
    const amount = Number(b?.amount);
    if (!Number.isFinite(amount) || amount < 1) return fail('Enter an amount of at least 1.');
    const micro = BigInt(Math.round(amount * 100)) * BigInt(MICRO / 100);
    const seat = await seatOf(u.id);
    if ((await tokenBalance(seat.publicKey)) < micro) return fail('You do not have that much USDC (Circle devnet).');
    const sig = await cashOut(seat, new PublicKey(u.pollar_wallet_solana), micro);
    await q('insert into money_moves(user_id, kind, amount, sig) values ($1,$2,$3,$4)', [u.id, 'cash_out', micro.toString(), sig]);
    return ok({ sig, link: explorer(sig) });
  }, { write: true });
}
