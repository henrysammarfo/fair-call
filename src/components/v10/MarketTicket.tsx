'use client';
import Link from 'next/link';
import clsx from 'clsx';
import * as I from '@/components/icons';
import { Roll, Sparkline } from '@/components/ui';
import { money, pct, timeLeft } from '@/lib/client/api';
import type { Market } from '@/lib/client/types';
import { art } from './shared';

/* Phone market card in the style Henry picked on the market page: a painted (copper-glass) stage,
   a glass pill kicker, a two-tone question, and a frosted ticket with the live chance and Yes / No. */
export function twoTone(q: string) { const w = q.split(' '); const h = Math.ceil(w.length / 2); return <>{w.slice(0, h).join(' ')} <span className="opacity-60">{w.slice(h).join(' ')}</span></>; }

export function MarketTicket({ m, now, className, big = false }: { m: Market & { spark?: number[] }; now: number; className?: string; big?: boolean }) {
  const yes = pct(m.price_yes_bps); const final = m.status === 'settled' || m.status === 'review';
  const left = timeLeft(m.deadline, now);
  const meta = m.status === 'settled' ? 'Settled' : m.status === 'review' ? 'Refunded' : m.status === 'deciding' ? 'Referee working' : left ? `${left} left` : 'Verdict due';
  const spark = m.spark?.length ? [5000, ...m.spark] : [5000, m.price_yes_bps];
  const verdict = m.status === 'review' ? 'REFUND' : m.outcome === 'yes' ? 'YES' : 'NO';
  return (
    <Link href={`/markets/${m.slug}`} className={clsx('on-art tk-stage press group relative block overflow-hidden rounded-[26px] p-3.5 text-left text-white', className)} style={{ background: art(m.category) }}>
      <span className="tk-shade pointer-events-none absolute inset-0" aria-hidden />
      <span className="relative flex items-center gap-2">
        <span className="inline-flex h-8 min-w-0 items-center gap-2 rounded-full bg-black/25 pl-1 pr-3 text-[12.5px] ring-1 ring-white/15 backdrop-blur">
          <span className="rounded-full bg-white/15 px-2 py-0.5">{m.category}</span><span className="truncate">{meta}</span>
        </span>
        {m.is_example ? <span className="ml-auto rounded-full bg-black/25 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[.08em] text-white/80 ring-1 ring-white/15 backdrop-blur">Example</span> : null}
      </span>
      <span className={clsx('break-anywhere relative mt-4 block px-1 font-medium leading-[1.12] tracking-[-0.025em]', big ? 'line-clamp-3 text-[24px]' : 'line-clamp-3 text-[21px]')}>{twoTone(m.question)}</span>
      <span className="relative mt-2 flex items-center gap-2 px-1 text-[12.5px] text-white/80">
        <span className="flex -space-x-1.5">{['#f59e0b', '#fb7185', '#a78bfa'].slice(0, Math.max(1, Math.min(3, m.traders))).map((c) => <i key={c} className="size-5 rounded-full ring-2 ring-black/30" style={{ background: c }} />)}</span>
        <span className="num">{m.traders} {m.traders === 1 ? 'person' : 'people'} · ${money(m.volume_micro)} in play</span>
      </span>
      <span className="tk-frost relative mt-4 block rounded-[20px] p-3.5">
        <span className="flex items-end justify-between gap-3">
          <span>
            <span className="flex items-center gap-1.5 whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[.1em] text-white/75"><i className={clsx('size-1.5 rounded-full', final ? 'bg-white/70' : 'bg-[#4ade80] shadow-[0_0_8px_#4ade80]')} />{final ? 'Verdict' : 'Chance of yes'}</span>
            <span className={clsx('num mt-1 block font-[family-name:var(--font-archivo)] text-[46px] font-extrabold leading-[.95] tracking-[-0.02em]', final && (m.status === 'review' ? 'text-amber-200' : m.outcome === 'yes' ? 'text-[#86efac]' : 'text-[#fda4af]'))} style={{ fontVariationSettings: "'wdth' 108" }}>{final ? verdict : <Roll value={`${yes}%`} />}</span>
          </span>
          {!final ? <Sparkline points={spark} fill={false} className="mb-1.5 h-12 w-[42%] text-white/85" /> : <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[12.5px] font-medium"><I.ShieldCheck className="size-4" glow={false} />Proof inside</span>}
        </span>
        {!final ? (
          <span className="mt-3 grid grid-cols-2 gap-2">
            <span className="flex h-11 items-center justify-center rounded-[14px] bg-[#4ade80] text-[15px] font-semibold text-[#052e16] shadow-[0_8px_24px_-10px_#4ade80]">Yes <span className="num ml-1.5 opacity-70">{yes}%</span></span>
            <span className="flex h-11 items-center justify-center rounded-[14px] bg-[#fb7185] text-[15px] font-semibold text-[#4c0519] shadow-[0_8px_24px_-10px_#fb7185]">No <span className="num ml-1.5 opacity-70">{100 - yes}%</span></span>
          </span>
        ) : (
          <span className="mt-3 flex h-11 items-center justify-between rounded-[14px] bg-white/90 pl-4 pr-1.5 text-[14.5px] font-semibold text-black">See the quotes and receipt<span className="grid size-8 place-items-center rounded-full bg-black text-white"><I.ArrowRight className="size-4" glow={false} /></span></span>
        )}
      </span>
    </Link>
  );
}
export function MarketTicketSkeleton({ className }: { className?: string }) {
  return <div className={clsx('skeleton h-[330px] !rounded-[26px]', className)} aria-hidden />;
}
