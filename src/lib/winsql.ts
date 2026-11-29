// Win cards: the SQL and the payout math, kept free of server-only imports so the unit test can run them.

/** Settled markets this person won, or refunded markets they were in, that have no win card yet. */
export const NEW_WINS_SQL = `
select m.id market_id, m.status, m.outcome, m.mint, m.market_pda,
       coalesce(sum(t.amount_in) filter (where t.side = m.outcome), 0)::text win_stake,
       coalesce(sum(t.amount_in), 0)::text stake,
       c.amount::text claimed
  from markets m
  join trades t on t.market_id = m.id and t.user_id = $1 and t.action = 'buy'
  left join claims c on c.market_id = m.id and c.user_id = $1
 where ((m.status = 'settled' and m.outcome is not null) or m.status = 'review')
   and not exists (select 1 from win_cards w where w.user_id = $1 and w.market_id = m.id)
 group by m.id, c.amount
having m.status = 'review' or coalesce(sum(t.amount_in) filter (where t.side = m.outcome), 0) > 0`;

/** Win cards not shown yet, newest first, with what the card needs. */
export const UNSEEN_SQL = `
select w.id, w.kind, w.side, w.stake::text, coalesce(c.amount, w.payout)::text payout, w.token,
       (c.market_id is not null) collected, m.slug, m.question
  from win_cards w join markets m on m.id = w.market_id
  left join claims c on c.market_id = w.market_id and c.user_id = w.user_id
 where w.user_id = $1 and w.seen_at is null
 order by w.created_at desc limit 5`;

export const INSERT_SQL = `insert into win_cards (user_id, market_id, kind, side, stake, payout, token)
  values ($1,$2,$3,$4,$5,$6,$7) on conflict (user_id, market_id) do nothing`;

/** Only the owner can mark their own card, and only once. */
export const SEEN_SQL = `update win_cards set seen_at = now() where id = $1 and user_id = $2 and seen_at is null returning id`;

/** Public share view: no names, no wallet, only the call and the result. */
export const SHARE_SQL = `
select w.id, w.kind, w.side, w.stake::text, coalesce(c.amount, w.payout)::text payout, w.token, m.slug, m.question, m.outcome
  from win_cards w join markets m on m.id = w.market_id
  left join claims c on c.market_id = w.market_id and c.user_id = w.user_id
 where w.id = $1`;

export type NewWinRow = { market_id: string; status: string; outcome: 'yes' | 'no' | null; mint: string | null; market_pda: string | null; win_stake: string; stake: string; claimed: string | null };
export type WinCard = { id: string; kind: 'win' | 'refund'; side: 'yes' | 'no' | null; stake: string; payout: string; token: 'USDC' | 'FCALL'; collected: boolean; slug: string; question: string };

/** Pool payout: your winning stake times the whole pot over the winning side's pot. Refunds pay back the stake. */
export function payoutOf(row: Pick<NewWinRow, 'status' | 'outcome' | 'win_stake' | 'stake' | 'claimed'>, pools?: { yes: bigint; no: bigint } | null): bigint {
  if (row.claimed != null) return BigInt(row.claimed);
  if (row.status === 'review') return BigInt(row.stake);
  const mine = BigInt(row.win_stake);
  if (!pools || !row.outcome) return mine;
  const win = row.outcome === 'yes' ? pools.yes : pools.no;
  if (win <= 0n) return mine;
  return (mine * (pools.yes + pools.no)) / win;
}

/** Valid uuid, so a bad share link is a clean 404 and never reaches the database as junk. */
export const isId = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
