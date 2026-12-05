/** Pure ticket maths, shared by the server, the stake sheet and the unit tests. Mirrors pm-AMM (anchor/programs/pm_amm/src/state.rs). */
/** pm-AMM bet_payout: pool × stake ÷ winning_total, floored in u128; the last claimer takes the remainder. */
export function betPayout(pool: bigint, stake: bigint, winningTotal: bigint, claimedStake: bigint, paidOut: bigint): bigint {
  if (winningTotal === 0n || stake === 0n) return 0n;
  if (claimedStake + stake >= winningTotal) return pool > paidOut ? pool - paidOut : 0n;
  return (pool * stake) / winningTotal;
}
/** Launch odds = YES share of stakes, in basis points (pm-AMM launch price = yes_total / total). */
export const oddsBps = (yes: bigint, no: bigint) => (yes + no === 0n ? 5000 : Number((yes * 10000n) / (yes + no)));
/** What a new stake pays if its side wins and nothing else changes (no outside trades). */
export function estimatePayout(yes: bigint, no: bigint, side: 'yes' | 'no', stake: bigint): bigint {
  const sideTotal = (side === 'yes' ? yes : no) + stake;
  return sideTotal > 0n ? ((yes + no + stake) * stake) / sideTotal : 0n;
}
/** Price lane outcome, same as ticket_oracle resolve_price: strictly above the strike is YES (1), a tie or below is NO (2). */
export const priceOutcome = (price: bigint, strike: bigint, above: boolean): 1 | 2 => ((above ? price > strike : price < strike) ? 1 : 2);
/** Combo: YES only if both legs settled on the chosen sides; any voided leg means no result (refund). */
export function comboOutcome(a: 0 | 1 | 2, b: 0 | 1 | 2, sideA: 1 | 2, sideB: 1 | 2): 1 | 2 | null {
  if (a === 0 || b === 0) return null;
  return a === sideA && b === sideB ? 1 : 2;
}
/** Rolling SOL tickets: strike rounded to $0.25; staking closes on the next half hour at least 40 min ahead; result 30 min later. */
export function solSlot(nowMs: number, price: number) {
  const strike = Math.round(price * 4) / 4;
  const close = Math.ceil((nowMs + 40 * 60_000) / (30 * 60_000)) * 30 * 60_000;
  return { strike, close, end: close + 30 * 60_000 };
}
