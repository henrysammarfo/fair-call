'use client';
import Link from 'next/link';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { Clock, Users, CheckCircle2, XCircle, Scale, Sparkles, TrendingUp, TrendingDown } from 'lucide-react';
import { Pill, Roll, Sparkline } from './ui';
import { CatTile } from './Brand';
import type { Market } from '@/lib/client/types';
import { money, pct, timeLeft } from '@/lib/client/api';

export function StatusPill({ m, now }: { m: Market; now: number }) {
  if (m.status === 'settled') return m.outcome === 'yes'
    ? <Pill tone="yes"><CheckCircle2 className="size-3.5" aria-hidden />Answer: Yes</Pill>
    : <Pill tone="no"><XCircle className="size-3.5" aria-hidden />Answer: No</Pill>;
  if (m.status === 'review') return <Pill tone="warn"><Scale className="size-3.5" aria-hidden />Refunded</Pill>;
  if (m.status === 'deciding') return <Pill tone="accent"><Sparkles className="size-3.5" aria-hidden />Referee working</Pill>;
  const left = timeLeft(m.deadline, now);
  return left ? <Pill><Clock className="size-3.5" aria-hidden />{left} left</Pill> : <Pill tone="accent"><Scale className="size-3.5" aria-hidden />Ready for a verdict</Pill>;
}

export function MarketCard({ m, now, i = 0 }: { m: Market & { spark?: number[] }; now: number; i?: number }) {
  const yes = pct(m.price_yes_bps);
  const settled = m.status === 'settled';
  const spark = m.spark?.length ? [5000, ...m.spark] : [5000, m.price_yes_bps];
  const delta = Math.round((m.price_yes_bps - 5000) / 100);
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.04, ease: [0.23, 1, 0.32, 1] }} className="h-full">
      <Link href={`/markets/${m.slug}`} className="card lift group relative flex h-full flex-col overflow-hidden p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <CatTile category={m.category} size={44} />
          <div className="min-w-0 flex-1">
            <h3 className="break-anywhere line-clamp-3 text-[15.5px] font-semibold leading-snug text-ink">{m.question}</h3>
          </div>
          {!settled ? (
            <div className="relative -mr-1 grid size-14 shrink-0 place-items-center" aria-label={`${yes} percent chance of Yes`}>
              <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--c-line-2)" strokeWidth="3" />
                <motion.circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--c-yes)" strokeWidth="3" strokeLinecap="round" pathLength={100}
                  initial={{ strokeDasharray: '0 100' }} animate={{ strokeDasharray: `${yes} 100` }} transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }} />
              </svg>
              <span className="num relative text-[14px] font-semibold leading-none">{yes}%</span>
            </div>
          ) : null}
        </div>

        {!settled ? (
          <div className="mt-3 flex items-end justify-between gap-3">
            <div className={clsx('num inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[12.5px] font-semibold', delta >= 0 ? 'text-yes' : 'text-no')}>
              {delta >= 0 ? <TrendingUp className="size-3.5" aria-hidden /> : <TrendingDown className="size-3.5" aria-hidden />}{delta >= 0 ? '+' : ''}{delta}%<span className="font-normal text-faint">&nbsp;since open</span>
            </div>
            <Sparkline points={spark} className={clsx('h-8 w-28', delta >= 0 ? 'text-yes' : 'text-no')} />
          </div>
        ) : null}

        <div className="mt-auto pt-4">
          {settled ? (
            <div className={clsx('flex h-11 items-center justify-center gap-2 rounded-xl text-[14px] font-semibold', m.outcome === 'yes' ? 'bg-yes-soft text-yes' : 'bg-no-soft text-no')}>
              {m.outcome === 'yes' ? <CheckCircle2 className="size-4" aria-hidden /> : <XCircle className="size-4" aria-hidden />}Settled {m.outcome === 'yes' ? 'Yes' : 'No'} with proof
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <span className="flex h-11 items-center justify-between rounded-xl bg-yes-soft px-3.5 text-[14px] font-semibold text-yes transition-colors group-hover:bg-yes/20">Yes<span className="num"><Roll value={`${yes}%`} /></span></span>
              <span className="flex h-11 items-center justify-between rounded-xl bg-no-soft px-3.5 text-[14px] font-semibold text-no transition-colors group-hover:bg-no/20">No<span className="num">{100 - yes}%</span></span>
            </div>
          )}
          <div className="mt-3 flex items-center gap-3 text-[12.5px] text-muted">
            <span className="num">${money(m.volume_micro)} vol</span>
            <span className="inline-flex items-center gap-1"><Users className="size-3.5" aria-hidden /><span className="num">{m.traders}</span></span>
            <span className="ml-auto"><StatusPill m={m} now={now} /></span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function MarketCardSkeleton() {
  return (
    <div className="card flex h-[232px] flex-col p-5" aria-hidden>
      <div className="flex gap-3"><div className="skeleton size-11 rounded-xl" /><div className="flex-1"><div className="skeleton mb-2 h-4 w-full" /><div className="skeleton h-4 w-2/3" /></div></div>
      <div className="mt-auto grid grid-cols-2 gap-2"><div className="skeleton h-11" /><div className="skeleton h-11" /></div>
    </div>
  );
}
