import { ok, handle } from '@/lib/server/api';
import { one, q } from '@/lib/server/db';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
/** Public numbers. House seeds are counted separately and never as users. */
export async function GET() {
  return handle(async () => {
    const u = await one<{ accounts: string; wallet_accounts: string }>(`select count(*)::text accounts, count(wallet_login)::text wallet_accounts from users where not is_test`);
    const s = await one<{ stakers: string; stakes: string; volume: string }>(`select count(distinct user_id)::text stakers, count(*)::text stakes, coalesce(sum(amount),0)::text volume from stakes where wallet_kind <> 'house' and user_id not in (select id from users where is_test)`);
    const h = await one<{ seeds: string; seed_volume: string }>(`select count(*)::text seeds, coalesce(sum(amount),0)::text seed_volume from stakes where wallet_kind = 'house'`);
    const t = await q<{ status: string; n: string }>(`select status, count(*)::text n from tickets where status not in ('failed','pending') group by status`);
    const p = await one<{ n: string; amt: string }>(`select count(*)::text n, coalesce(sum(p.amount),0)::text amt from payouts p where exists (select 1 from stakes s where s.wallet = p.wallet and s.ticket_id = p.ticket_id and s.wallet_kind <> 'house' and s.user_id not in (select id from users where is_test))`);
    return ok({ accounts: Number(u!.accounts), walletAccounts: Number(u!.wallet_accounts), stakers: Number(s!.stakers), stakes: Number(s!.stakes), volumeMicro: s!.volume,
      houseSeeds: Number(h!.seeds), houseSeedMicro: h!.seed_volume, tickets: Object.fromEntries(t.map((r) => [r.status, Number(r.n)])), payouts: Number(p!.n), payoutMicro: p!.amt, at: new Date().toISOString(),
      note: 'Circle devnet USDC (4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU). House seeds (1 on each side of every ticket) are shown separately and are not counted as users or volume.' });
  });
}
