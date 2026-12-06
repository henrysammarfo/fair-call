'use client';
import Link from 'next/link';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { Clock, CheckCircle2, XCircle, Scale, Sparkles } from '@/components/icons';
import { Pill, Roll, Sparkline } from './ui';
import type { Market } from '@/lib/client/types';
import { money, pct, timeLeft } from '@/lib/client/api';
import { TitleText } from '@/lib/client/titleDisplay';
import { art } from './v10/shared';
import { Face, FaceStack } from '@/components/Face';

export function StatusPill({ m, now }: { m: Market; now: number }) {
  if (m.status === 'settled') return m.outcome === 'yes'
    ? <Pill tone="yes"><CheckCircle2 className="size-3.5" aria-hidden />Answer: Yes</Pill>
    : <Pill tone="no"><XCircle className="size-3.5" aria-hidden />Answer: No</Pill>;
  if (m.status === 'review') return <Pill tone="warn"><Scale className="size-3.5" aria-hidden />Refunded</Pill>;
  if (m.status === 'deciding') return <Pill tone="accent"><Sparkles className="size-3.5" aria-hidden />Waiting for result</Pill>;
  const left = timeLeft(m.deadline, now);
  return left ? <Pill><Clock className="size-3.5" aria-hidden />{left} left</Pill> : <Pill tone="accent"><Scale className="size-3.5" aria-hidden />Result due</Pill>;
}

/** Jiro template card: title + kind on top, the "screenshot" below (a painted topic field with the live chance). */
export function MarketCard({ m, now, i = 0 }: { m: Market & { spark?: number[] }; now: number; i?: number }) {
  const yes = pct(m.price_yes_bps);
  const final = m.status === 'settled' || m.status === 'review';
  const spark = m.spark?.length ? [5000, ...m.spark] : [5000, m.price_yes_bps];
  const left = timeLeft(m.deadline, now);
  const meta = m.status === 'settled' ? 'Settled' : m.status === 'review' ? 'Refunded' : m.status === 'deciding' ? 'Waiting for result' : left ? `${left} left` : 'Result due';
  const word = m.status === 'review' ? 'REFUND' : m.outcome === 'yes' ? 'YES' : 'NO';
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.04, ease: [0.23, 1, 0.32, 1] }} className="h-full">
      <Link href={`/now/${m.slug}`} className="press group flex h-full flex-col overflow-hidden rounded-[14px] bg-[#141418] ring-1 ring-white/[.08] transition-shadow hover:ring-[#8b5cf6]/60 hover:shadow-[0_0_40px_-12px_#8b5cf6]">
        <div className="px-3.5 pb-3 pt-3">
          <h3 className="break-anywhere line-clamp-2 min-h-[2.6em] text-[15px] font-semibold leading-snug text-white"><TitleText text={m.question} /></h3>
          <p className="mt-1 flex items-center gap-2 text-[12.5px] text-[#9a9aa6]">{m.category} · {meta}{m.is_example ? <span className="ml-auto font-mono text-[10px] uppercase tracking-[.08em] text-[#c4b5fd]">Example</span> : null}</p>
        </div>
        <div className="on-art relative mx-1.5 mb-1.5 mt-auto aspect-[16/9] overflow-hidden rounded-[10px]" style={{ background: art(m.category) }}>
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/.55),transparent_60%)]" />
          {!final ? <Sparkline points={spark} fill={false} className="absolute inset-x-3 top-3 h-12 w-[calc(100%-24px)] text-white/80" /> : null}
          <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-white">
            {final
              ? <p className={clsx('font-[family-name:var(--font-archivo)] text-[30px] font-extrabold leading-none', m.status === 'review' ? 'text-amber-300' : m.outcome === 'yes' ? 'text-[#4ade80]' : 'text-[#fb7185]')}>{word}</p>
              : <p className="num font-[family-name:var(--font-archivo)] text-[34px] font-extrabold leading-none"><Roll value={`${yes}%`} /><span className="ml-1.5 font-sans text-[11px] font-medium uppercase tracking-[.06em] text-white/75">yes</span></p>}
            <div className="flex shrink-0 flex-col items-end gap-1"><FaceStack faces={m.faces} total={m.traders} size={20} /><p className="num text-right font-mono text-[11px] text-white/80">{money(m.volume_micro)} {m.token ?? 'USDC'} · {m.traders} {m.traders === 1 ? 'person' : 'people'}</p></div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/** Same boxes as the card, so nothing jumps when the real cards arrive. */
export function MarketCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[14px] bg-[#141418] ring-1 ring-white/[.08]" aria-hidden>
      <div className="px-3.5 pb-3 pt-3"><div className="skeleton h-4 w-full" /><div className="skeleton mt-2 h-3 w-1/2" /></div>
      <div className="skeleton mx-1.5 mb-1.5 aspect-[16/9] !rounded-[10px]" />
    </div>
  );
}
