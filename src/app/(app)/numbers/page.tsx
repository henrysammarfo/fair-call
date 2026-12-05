'use client';
import { useApi, money } from '@/lib/client/api';
import { Skeleton } from '@/components/ui';
type N = { accounts: number; walletAccounts: number; stakers: number; stakes: number; volumeMicro: string; houseSeeds: number; houseSeedMicro: string; tickets: Record<string, number>; payouts: number; payoutMicro: string; at: string };
export default function Numbers() {
  const { data } = useApi<N>('/api/numbers', { refreshMs: 30000 });
  const cells: [string, string][] = data ? [
    ['Accounts', String(data.accounts)], ['Signed in with Solflare', String(data.walletAccounts)], ['People who staked', String(data.stakers)], ['Stakes', String(data.stakes)],
    ['Staked by people', '$' + money(data.volumeMicro)], ['Paid out or refunded', '$' + money(data.payoutMicro)],
    ['Open tickets', String(data.tickets.open ?? 0)], ['Settled tickets', String(data.tickets.settled ?? 0)], ['Voided tickets', String(data.tickets.voided ?? 0)],
  ] : [];
  return (
    <div className="mx-auto max-w-[980px]">
      <h1 className="display text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[46px]">Numbers</h1>
      <p className="mt-2 max-w-[600px] text-[15px] text-muted">Live from our database and Solana devnet. House seeds ({data ? `${data.houseSeeds} stakes, $${money(data.houseSeedMicro)}` : '…'}) are left out of every number here.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
        {data ? cells.map(([k, v]) => (<div key={k} className="rounded-[22px] bg-card p-4 hairline sm:p-5"><p className="text-[13px] text-muted">{k}</p><p className="num mt-1.5 text-[28px] font-semibold leading-none sm:text-[34px]">{v}</p></div>))
          : Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className="h-[96px] rounded-[22px]" />)}
      </div>
      {data ? <p className="mt-4 text-[12.5px] text-muted">Updated {new Date(data.at).toLocaleTimeString()}.</p> : null}
    </div>
  );
}
