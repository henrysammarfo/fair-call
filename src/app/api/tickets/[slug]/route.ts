import { PublicKey } from '@solana/web3.js';
import { ok, fail, handle } from '@/lib/server/api';
import { currentUser } from '@/lib/server/session';
import { q } from '@/lib/server/db';
import { ticketBySlug, publicTicket, readPosition, type TicketRow } from '@/lib/server/ticket/service';
import { vaultCached, realCounts } from '@/lib/server/ticket/read';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return handle(async () => {
    const { slug } = await params;
    if (!/^[a-z0-9-]{3,80}$/.test(slug)) return fail('That ticket does not exist.', 404);
    const t = await ticketBySlug(slug);
    if (!t || t.status === 'failed' || t.status === 'pending') return fail('That ticket does not exist.', 404);
    const v = t.bet_vault ? await vaultCached(t.bet_vault, 4000) : null;
    const legs = t.leg_a ? await q<TicketRow>('select * from tickets where id = any($1::uuid[])', [[t.leg_a, t.leg_b]]) : [];
    const u = await currentUser();
    const mine: { wallet: string; yes: string; no: string; paid: { kind: string; amount: string; sig: string } | null }[] = [];
    const myStakes: { side: 'yes' | 'no'; amount: string; sig: string }[] = [];
    if (u) {
      myStakes.push(...await q<{ side: 'yes' | 'no'; amount: string; sig: string }>(
        `select side, amount::text, sig from stakes where ticket_id = $1 and user_id = $2 and wallet_kind <> 'house' and sig is not null order by created_at`,
        [t.id, u.id],
      ));
      if (t.bet_vault) {
        const wallets = [u.seat_pubkey, ...(await q<{ wallet_login: string | null }>('select wallet_login from users where id = $1', [u.id])).map((r) => r.wallet_login).filter(Boolean) as string[]];
        for (const w of wallets) {
          const p = await readPosition(new PublicKey(t.bet_vault), new PublicKey(w));
          if (p && p.yes + p.no > 0n) {
            const paid = (await q<{ kind: string; amount: string; sig: string }>('select kind, amount::text, sig from payouts where ticket_id = $1 and wallet = $2', [t.id, w]))[0] ?? null;
            mine.push({ wallet: w, yes: p.yes.toString(), no: p.no.toString(), paid });
          }
        }
      }
    }
    return ok({ ticket: publicTicket(t, v, (await realCounts([t.id])).get(t.id)), legs: legs.map((l) => ({ slug: l.slug, title: l.title, id: l.id, status: l.status, outcome: l.outcome, side: l.id === t.leg_a ? t.side_a : t.side_b })), mine, myStakes, vault: v ? { launched: v.launched, settled: v.settled, voided: v.voided, refunding: v.refunding, winningSide: v.winningSide, payoutPool: v.payoutPool.toString(), commitEndTs: v.commitEndTs, marketEndTs: v.marketEndTs } : null });
  });
}
