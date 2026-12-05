'use client';
import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { useApi } from '@/lib/client/api';
import { useNow, ErrorBox } from '@/components/ui';
import { FILTERS, type Ticket } from '@/lib/client/types';
import { TicketCard, TicketSkeleton } from '@/components/ticket/TicketCard';
import { StakeSheet } from '@/components/ticket/StakeSheet';
import { RiskNote } from '@/components/ticket/parts';

export function NowView() {
  const { data, error, loading, reload } = useApi<{ tickets: Ticket[] }>('/api/tickets', { refreshMs: 15000 });
  const now = useNow(15000);
  const [f, setF] = useState<(typeof FILTERS)[number]>('All');
  const [pick, setPick] = useState<{ t: Ticket; side: 'yes' | 'no' | null } | null>(null);
  const all = useMemo(() => data?.tickets ?? [], [data]);
  const list = useMemo(() => all.filter((t) => f === 'All' || t.category === f).sort((a, b) => +new Date(a.closesAt) - +new Date(b.closesAt)), [all, f]);
  const soon = list.filter((t) => t.status === 'open' && +new Date(t.closesAt) > now);
  const rest = list.filter((t) => !soon.includes(t));
  return (
    <div>
      <header className="mb-6 lg:mb-8">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-muted">Rules locked on chain before the first stake</p>
        <h1 className="display mt-2 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[48px]">What happens next?</h1>
        <p className="mt-2 max-w-[560px] text-[15.5px] text-muted">Pick a side on a real number: a price, an official print, a match. Every ticket names its source and settles on Solana by that rule.</p>
      </header>
      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0" role="tablist" aria-label="Filter tickets">
        {FILTERS.map((x) => (
          <button key={x} role="tab" aria-selected={f === x} onClick={() => setF(x)}
            className={clsx('press h-10 shrink-0 rounded-full px-4 text-[14.5px] font-medium', f === x ? 'bg-ink text-page' : 'bg-raised text-ink-2 hairline hover:text-ink')}>{x}</button>
        ))}
      </div>
      {error ? <ErrorBox message={error.message} onRetry={reload} /> : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {loading && !data ? Array.from({ length: 6 }, (_, i) => <TicketSkeleton key={i} />) : soon.map((t, i) => <TicketCard key={t.slug} t={t} now={now} i={i} onPick={(t, side) => setPick({ t, side })} />)}
      </div>
      {data && !soon.length ? <p className="rounded-[20px] bg-well p-6 text-center text-[15px] text-muted">Nothing open in {f} right now. New SOL tickets open every half hour.</p> : null}
      {rest.length ? (<>
        <h2 className="mb-3 mt-10 text-[20px] font-semibold tracking-[-0.01em]">Closed and settled</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rest.slice(0, 12).map((t, i) => <TicketCard key={t.slug} t={t} now={now} i={i} onPick={() => {}} />)}</div>
      </>) : null}
      <RiskNote className="mt-10" />
      {pick ? <StakeSheet t={pick.t} side={pick.side} onClose={() => setPick({ ...pick, side: null })} onDone={reload} /> : null}
    </div>
  );
}
