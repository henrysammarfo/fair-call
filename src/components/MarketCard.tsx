'use client';
import Link from 'next/link';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { Clock, Users, CheckCircle2, XCircle, Scale, Sparkles } from 'lucide-react';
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
  const final = m.status === 'settled' || m.status === 'review';
  const spark = m.spark?.length ? [5000, ...m.spark] : [5000, m.price_yes_bps];
  const left = timeLeft(m.deadline, now);
  const meta = m.status === 'settled' ? 'Settled' : m.status === 'review' ? 'Refunded' : m.status === 'deciding' ? 'Referee working' : left ? `${left} left` : 'Waiting for verdict';
  const word = m.status === 'review' ? 'REFUND' : m.outcome === 'yes' ? 'YES' : 'NO';
  const tone = m.status === 'review' ? 'text-warn' : m.outcome === 'yes' ? 'text-yes' : 'text-no';
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.04, ease: [0.23, 1, 0.32, 1] }} className="h-full">
      <Link href={`/markets/${m.slug}`} className="spotlight press group flex h-full flex-col rounded-[20px] bg-card p-4 shadow-[var(--shadow-soft)] sm:p-5">
        <div className="flex items-center gap-2.5">
          <CatTile category={m.category} size={28} />
          <span className="eyebrow min-w-0 truncate">{m.category} · {meta}</span>
          {m.is_example ? <span className="ml-auto shrink-0 font-mono text-[10.5px] uppercase tracking-[.08em] text-accent">Example</span> : null}
        </div>
        <h3 className="break-anywhere mt-3 line-clamp-3 text-[16px] font-semibold leading-snug tracking-[-0.01em] text-ink">{m.question}</h3>
        {!final ? <Sparkline points={spark} className={clsx('mt-4 h-9 w-full', yes >= 50 ? 'text-yes' : 'text-no')} /> : null}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          {final ? (
            <div>
              <p className={clsx('display text-[24px] font-semibold leading-none tracking-[-0.03em]', tone)}>{word}</p>
              <p className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[.06em] text-muted"><CheckCircle2 className="size-3.5 text-yes" aria-hidden />Receipt on Solana</p>
            </div>
          ) : (
            <div>
              <p className="num text-[24px] font-semibold leading-none tracking-[-0.02em] text-yes"><Roll value={`${yes}%`} /></p>
              <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[.06em] text-muted">Yes</p>
            </div>
          )}
          <div className="text-right font-mono text-[12px] text-muted">
            {!final ? <p className="num"><span className="text-no">{100 - yes}%</span> No</p> : null}
            <p className="num mt-0.5">${money(m.volume_micro)} vol · <Users className="inline size-3 align-[-1px]" aria-hidden /> {m.traders}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/** Same boxes as the card, so nothing jumps when the real cards arrive. */
export function MarketCardSkeleton() {
  return (
    <div className="flex h-[212px] flex-col rounded-[20px] bg-card p-4 shadow-[var(--shadow-soft)] sm:p-5" aria-hidden>
      <div className="flex items-center gap-2.5"><div className="skeleton size-7 rounded-lg" /><div className="skeleton h-3 w-28" /></div>
      <div className="skeleton mt-3 h-4 w-full" /><div className="skeleton mt-2 h-4 w-2/3" />
      <div className="skeleton mt-4 h-9 w-full" />
      <div className="mt-auto flex items-end justify-between"><div className="skeleton h-6 w-14" /><div className="skeleton h-3 w-24" /></div>
    </div>
  );
}
