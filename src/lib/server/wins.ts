import 'server-only';
import { q, one } from './db';
import * as chain from './chain';
import { NEW_WINS_SQL, UNSEEN_SQL, INSERT_SQL, SEEN_SQL, SHARE_SQL, payoutOf, isId, type NewWinRow, type WinCard } from '@/lib/winsql';

/** Makes a card for every new win or refund, then returns the ones this person has not seen yet. */
export async function unseenWins(userId: string): Promise<WinCard[]> {
  const fresh = await q<NewWinRow>(NEW_WINS_SQL, [userId]);
  for (const r of fresh) {
    let pools: { yes: bigint; no: bigint } | null = null;
    if (r.status === 'settled' && r.claimed == null && r.market_pda) {
      const st = await chain.marketState(r.market_pda).catch(() => null);
      if (st) pools = { yes: st.yesPool, no: st.noPool };
    }
    const kind = r.status === 'review' ? 'refund' : 'win';
    await q(INSERT_SQL, [userId, r.market_id, kind, kind === 'win' ? r.outcome : null, kind === 'win' ? r.win_stake : r.stake, payoutOf(r, pools).toString(), chain.tokenOf(r.mint)]);
  }
  return q<WinCard>(UNSEEN_SQL, [userId]);
}

export async function markSeen(userId: string, id: string) {
  if (!isId(id)) return false;
  return !!(await one(SEEN_SQL, [id, userId]));
}

export type ShareCard = { id: string; kind: 'win' | 'refund'; side: 'yes' | 'no' | null; stake: string; payout: string; token: 'USDC' | 'FCALL'; slug: string; question: string };
export async function shareCard(id: string) {
  if (!isId(id)) return null;
  return one<ShareCard>(SHARE_SQL, [id]);
}
