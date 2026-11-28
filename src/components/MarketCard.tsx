'use client';
import Link from 'next/link';
import { Clock, Users, CheckCircle2, XCircle, Scale, Sparkles } from 'lucide-react';
import { ChanceBar, Pill } from './ui';
import type { Market } from '@/lib/client/types';
import { money, pct, timeLeft } from '@/lib/client/api';

export function StatusPill({ m, now }: { m: Market; now: number }) {
  if (m.status === 'settled') return m.outcome === 'yes'
    ? <Pill tone="yes"><CheckCircle2 className="size-3.5" aria-hidden />Answer: Yes</Pill>
    : <Pill tone="no"><XCircle className="size-3.5" aria-hidden />Answer: No</Pill>;
  if (m.status === 'review') return <Pill tone="warn"><Scale className="size-3.5" aria-hidden />Being reviewed</Pill>;
  if (m.status === 'deciding') return <Pill tone="accent"><Sparkles className="size-3.5" aria-hidden />Referee working</Pill>;
  const left = timeLeft(m.deadline, now);
  return left ? <Pill><Clock className="size-3.5" aria-hidden />{left} left</Pill> : <Pill tone="accent"><Scale className="size-3.5" aria-hidden />Ready for a verdict</Pill>;
}

export function MarketCard({ m, now }: { m: Market; now: number }) {
  const yes = pct(m.price_yes_bps);
  const settled = m.status === 'settled';
  return (
    <Link href={`/markets/${m.slug}`} className="card lift press group flex h-full flex-col p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-semibold text-muted">{m.category}</span>
        {m.is_example ? <Pill tone="accent">Example</Pill> : null}
        <span className="ml-auto"><StatusPill m={m} now={now} /></span>
      </div>
      <h3 className="break-anywhere text-[17px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[18px]">{m.question}</h3>
      <div className="mt-auto pt-5">
        {settled ? (
          <p className="text-[14px] text-muted">Settled by the referee with checked quotes.</p>
        ) : (
          <>
            <div className="mb-2 flex items-baseline justify-between">
              <span className="num text-[26px] font-semibold tracking-[-0.02em] text-yes">{yes}%<span className="ml-1.5 text-[14px] font-medium text-muted">chance of Yes</span></span>
            </div>
            <ChanceBar bps={m.price_yes_bps} />
          </>
        )}
        <div className="mt-4 flex items-center gap-4 text-[13px] text-muted">
          <span className="num">${money(m.volume_micro)} traded</span>
          <span className="inline-flex items-center gap-1"><Users className="size-3.5" aria-hidden /><span className="num">{m.traders}</span></span>
        </div>
      </div>
    </Link>
  );
}

export function MarketCardSkeleton() {
  return (
    <div className="card flex h-[228px] flex-col p-6" aria-hidden>
      <div className="skeleton mb-4 h-4 w-20" /><div className="skeleton mb-2 h-5 w-full" /><div className="skeleton h-5 w-2/3" />
      <div className="mt-auto"><div className="skeleton mb-3 h-7 w-32" /><div className="skeleton h-2 w-full" /></div>
    </div>
  );
}
