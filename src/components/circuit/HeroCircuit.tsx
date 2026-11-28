'use client';
// Landing and login: the circuit replaying a real settled market, loaded from the API.
import Link from 'next/link';
import { useApi } from '@/lib/client/api';
import type { MarketDetail, MarketList } from '@/lib/client/types';
import { RefereeCircuit, RefereeCircuitSkeleton } from './RefereeCircuit';
import { circuitFromVerdict } from './fromVerdict';

export function HeroCircuit({ className }: { className?: string }) {
  const list = useApi<MarketList>('/api/markets?status=settled&page=1');
  const pick = list.data?.rows.find((m) => m.outcome && m.is_example) ?? list.data?.rows.find((m) => m.outcome) ?? list.data?.rows[0];
  const d = useApi<MarketDetail>(pick ? `/api/markets/${pick.slug}` : null);
  const data = d.data?.verdict ? circuitFromVerdict(d.data.verdict, d.data.links) : null;
  return (
    <div id="circuit" className={className}>
      <div className="mb-4 flex min-w-0 items-baseline gap-3">
        <span className="eyebrow shrink-0">Replay · a real market</span>
        {pick ? <Link href={`/markets/${pick.slug}`} className="min-w-0 truncate text-[13.5px] font-medium text-ink-2 hover:text-ink">{pick.question}</Link> : <span className="skeleton h-4 w-48" />}
      </div>
      {data ? <RefereeCircuit data={data} mode="loop" label={`How “${pick?.question}” was decided`} /> : <RefereeCircuitSkeleton />}
    </div>
  );
}
