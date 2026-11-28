import { withUser, ok, fail } from '@/lib/server/api';
import { conn, mint, explorer } from '@/lib/server/chain';
import { q, one } from '@/lib/server/db';
export const runtime = 'nodejs';
// Records a move the user made with Pollar from their Pollar wallet into their Fair Call balance.
// We do not trust the client: we read the transaction from the chain and check sender, receiver and token.
export async function POST(req: Request) {
  return withUser(req, async (u) => {
    const b = await req.json().catch(() => null);
    const sig = String(b?.sig ?? '').slice(0, 120);
    if (!/^[1-9A-HJ-NP-Za-km-z]{60,100}$/.test(sig)) return fail('That receipt does not look right.');
    if (await one('select 1 from money_moves where sig = $1', [sig])) return ok({ ok: true });
    const tx = await conn().getParsedTransaction(sig, { commitment: 'confirmed', maxSupportedTransactionVersion: 0 });
    if (!tx || tx.meta?.err) return fail('We cannot find that move on the network yet. Try again in a few seconds.');
    const pre = tx.meta?.preTokenBalances ?? [], post = tx.meta?.postTokenBalances ?? [];
    const delta = (owner: string) => {
      const a = post.find((x) => x.owner === owner && x.mint === mint().toBase58());
      const bb = pre.find((x) => x.owner === owner && x.mint === mint().toBase58());
      return BigInt(a?.uiTokenAmount.amount ?? '0') - BigInt(bb?.uiTokenAmount.amount ?? '0');
    };
    const got = delta(u.seat_pubkey);
    if (got <= 0n || !u.pollar_wallet_solana || delta(u.pollar_wallet_solana) >= 0n) return fail('That move did not go from your Pollar wallet to your Fair Call balance.');
    await q('insert into money_moves(user_id, kind, amount, sig) values ($1,$2,$3,$4)', [u.id, 'pollar_in', got.toString(), sig]);
    return ok({ ok: true, amount: got.toString(), link: explorer(sig) });
  }, { write: true });
}
