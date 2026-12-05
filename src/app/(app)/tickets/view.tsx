'use client';
import Link from 'next/link';
import { useState } from 'react';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { useApi, money } from '@/lib/client/api';
import type { MyTicket } from '@/lib/client/types';
import { Segmented } from '@/components/motion';
import { NeedSignIn } from '@/components/NeedSignIn';
import { ErrorBox, Skeleton } from '@/components/ui';
import { CatChip, Tone, shortClock, statusWord, TxLink } from '@/components/ticket/parts';
import { LogoMark } from '@/components/Logo';

const LIVE = ['open', 'live', 'resolved', 'listing'];
export function TicketsView() {
  return <NeedSignIn next="/tickets" why="Your tickets are saved to your account, so you see them on any device."><Mine /></NeedSignIn>;
}
function Mine() {
  const { data, error, loading, reload } = useApi<{ tickets: MyTicket[] }>('/api/my/tickets', { refreshMs: 20000 });
  const [tab, setTab] = useState<'live' | 'done'>('live');
  const rows = data?.tickets ?? [];
  const shown = rows.filter((r) => (tab === 'live' ? LIVE.includes(r.status) : !LIVE.includes(r.status)));
  return (
    <div className="mx-auto max-w-[880px]">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="display text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[46px]">My tickets</h1><p className="mt-2 text-[15px] text-muted">Every stake you made, its rule, and what it paid.</p></div>
        <Segmented id="mytabs" value={tab} onChange={setTab} options={[{ value: 'live', label: 'Live' }, { value: 'done', label: 'Done' }]} />
      </header>
      {error ? <ErrorBox message={error.message} onRetry={reload} /> : null}
      {loading && !data ? <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[132px] rounded-[22px]" />)}</div> : null}
      {data && !shown.length ? (
        <div className="grid place-items-center rounded-[26px] bg-card px-6 py-12 text-center hairline">
          <LogoMark className="size-14" />
          <p className="mt-4 text-[18px] font-semibold">{tab === 'live' ? 'No live tickets yet' : 'Nothing finished yet'}</p>
          <p className="mt-1 max-w-[360px] text-[14.5px] text-muted">{tab === 'live' ? 'Pick Yes or No on anything in Now. It takes four taps.' : 'Settled and refunded tickets show up here with their receipts.'}</p>
          {tab === 'live' ? <Link href="/now" className="press mt-5 inline-flex h-12 items-center rounded-full bg-ink px-6 text-[15px] font-semibold text-page">See what is open</Link> : null}
        </div>
      ) : null}
      <ul className="space-y-3">
        {shown.map((r, i) => {
          const st = statusWord(r); const won = r.status === 'settled' && r.outcome === r.side;
          return (
            <motion.li key={r.slug + r.side} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Link href={`/now/${r.slug}`} className="stub press grid grid-cols-[1fr_auto] items-stretch overflow-hidden rounded-[22px] bg-card hairline [--perf:50%]">
                <div className="min-w-0 p-4 sm:p-5">
                  <div className="flex items-center gap-2.5"><CatChip category={r.category} /><p className="min-w-0 truncate font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Result {shortClock(r.market_end)}</p></div>
                  <p className="mt-2.5 line-clamp-2 text-[16px] font-semibold leading-snug [overflow-wrap:anywhere]">{r.title}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2"><Tone tone={st.tone}>{st.word}</Tone>{r.payout ? <TxLink sig={r.payout.sig} label={r.payout.kind === 'refund' ? 'Refund receipt' : 'Payout receipt'} /> : null}</div>
                </div>
                <div className={clsx('flex w-[104px] flex-col items-center justify-center border-l-[1.5px] border-dashed border-line-2 px-2 text-center sm:w-[128px]', won && 'bg-yes-soft')}>
                  <span className={clsx('font-mono text-[11px] font-semibold uppercase tracking-[0.14em]', r.side === 'yes' ? 'text-yes' : 'text-no')}>{r.side}</span>
                  <span className="num mt-1 text-[22px] font-semibold leading-none">${money(r.staked)}</span>
                  {r.payout ? <span className="num mt-1.5 text-[12.5px] text-muted">got ${money(r.payout.amount)}</span> : null}
                </div>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
