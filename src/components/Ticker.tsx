'use client';
import Link from 'next/link';
import clsx from 'clsx';
import { useApi, money } from '@/lib/client/api';
import { Avatar } from './Brand';

type Row = { side: 'yes' | 'no'; action: string; amount: string; who: string; slug: string; question: string };

/** Live strip of the latest bets, like an exchange tape. Pauses on hover; still under reduced motion. */
export function Ticker() {
  const { data } = useApi<{ rows: Row[] }>('/api/activity', { refreshMs: 15000 });
  const rows = data?.rows ?? [];
  if (rows.length < 3) return null;
  const items = [...rows, ...rows];
  return (
    <div className="group relative overflow-hidden border-b border-line bg-card/60" aria-label="Latest bets">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-page to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-page to-transparent" />
      <ul className="flex w-max animate-[tape_60s_linear_infinite] gap-6 py-2 pl-6 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {items.map((r, i) => (
          <li key={i} className="flex items-center gap-2 whitespace-nowrap text-[13px]">
            <Avatar name={r.who} size={18} className="!ring-0" />
            <span className="text-ink-2">{r.who}</span>
            <span className="text-muted">{r.action === 'buy' ? 'bet' : 'sold'}</span>
            <span className={clsx('num font-semibold', r.side === 'yes' ? 'text-yes' : 'text-no')}>{r.side === 'yes' ? 'Yes' : 'No'} ${money(r.amount)}</span>
            <span className="text-muted">on</span>
            <Link href={`/markets/${r.slug}`} className="max-w-[260px] truncate text-ink-2 hover:text-ink" tabIndex={i >= rows.length ? -1 : 0}>{r.question}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
