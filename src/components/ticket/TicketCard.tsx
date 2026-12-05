'use client';
import Link from 'next/link';
import clsx from 'clsx';
import { motion } from 'motion/react';
import type { Ticket } from '@/lib/client/types';
import { people } from '@/lib/client/types';
import { money } from '@/lib/client/api';
import { CatChip, Split, closesWords, statusWord, Tone, yesPct } from './parts';

const TINT: Record<string, string> = { Crypto: 'rgb(143 180 255 / .16)', Prints: 'rgb(251 191 36 / .12)', Rates: 'rgb(45 212 191 / .13)', Esports: 'rgb(244 114 182 / .13)', Combo: 'rgb(167 139 250 / .16)' };

/** One ticket as an admit-one stub. Body opens the ticket; the stub below the perforation is Yes / No (tap 1 of 3). */
export function TicketCard({ t, now, onPick, i = 0 }: { t: Ticket; now: number; onPick: (t: Ticket, side: 'yes' | 'no') => void; i?: number }) {
  const y = yesPct(t), open = t.status === 'open' && new Date(t.closesAt).getTime() > now;
  const st = statusWord(t);
  return (
    <motion.article initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.04, duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      className="stub stub-glow relative flex min-w-0 flex-col rounded-[24px] shadow-[var(--shadow-soft)]" style={{ ['--tint' as string]: TINT[t.category] }}>
      <Link href={`/now/${t.slug}`} className="block min-w-0 flex-1 p-5 pb-4 outline-offset-[-4px]">
        <div className="flex items-center gap-2.5">
          <CatChip category={t.category} />
          <p className="min-w-0 truncate font-mono text-[11.5px] uppercase tracking-[0.12em] text-muted">{t.category} · {open ? closesWords(t.closesAt, now) : st.word}</p>
        </div>
        <h3 className="mt-3.5 line-clamp-2 text-[18px] font-semibold leading-[1.25] tracking-[-0.01em] [overflow-wrap:anywhere]">{t.title}</h3>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div><p className="num text-[30px] font-semibold leading-none text-yes">{y}%</p><p className="mt-1 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">on yes</p></div>
          <p className="text-right text-[13px] leading-snug text-muted"><span className="num text-ink-2">${money(t.pot)}</span> pot<br /><span className="num text-ink-2">{people(t)}</span> {people(t) === 1 ? 'person' : 'people'}</p>
        </div>
        <Split bps={t.yesBps} className="mt-3" />
      </Link>
      <div className="perf mx-5" aria-hidden />
      <div className="grid h-[74px] grid-cols-2 gap-2 p-3">
        {open ? (<>
          <button onClick={() => onPick(t, 'yes')} className="press rounded-[16px] bg-yes-soft text-[16px] font-semibold text-yes hover:bg-yes hover:text-black">Yes <span className="num opacity-80">{y}%</span></button>
          <button onClick={() => onPick(t, 'no')} className="press rounded-[16px] bg-no-soft text-[16px] font-semibold text-no hover:bg-no hover:text-black">No <span className="num opacity-80">{100 - y}%</span></button>
        </>) : (
          <Link href={`/now/${t.slug}`} className={clsx('press col-span-2 flex items-center justify-center rounded-[16px] bg-well text-[15px] font-semibold')}><Tone tone={st.tone}>{st.word}</Tone></Link>
        )}
      </div>
    </motion.article>
  );
}
export function TicketSkeleton() { return <div className="skeleton h-[262px] rounded-[24px]" aria-hidden />; }
