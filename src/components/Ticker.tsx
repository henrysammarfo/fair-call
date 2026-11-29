'use client';
import Link from 'next/link';
import clsx from 'clsx';
import { useApi, money } from '@/lib/client/api';
import { Face, FaceStack } from '@/components/Face';

type Row = { face?: string; side: 'yes' | 'no'; action: string; amount: string; who: string; slug: string; question: string; token?: string };

/** Live strip of the latest bets, like an exchange tape. Pauses on hover; still under reduced motion. */
export function Ticker() {
  const { data } = useApi<{ rows: Row[] }>('/api/activity', { refreshMs: 15000 });
  const rows = data?.rows ?? [];
  if (rows.length < 5) return null;
  const items = [...rows, ...rows];
  return (
    <div className="group relative h-8 overflow-hidden bg-well" aria-label="Latest bets">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-well to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-well to-transparent" />
      <ul className="flex w-max animate-[tape_60s_linear_infinite] h-8 items-center gap-6 pl-6 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {items.map((r, i) => (
          <li key={i} className="flex items-center gap-2 whitespace-nowrap font-mono text-[12px]">
            <Face value={r.face} seed={r.who} size={16} />
            <span className="text-ink-2">{r.who}</span>
            <span className="text-muted">{r.action === 'buy' ? 'bet' : 'sold'}</span>
            <span className={clsx('num font-semibold', r.side === 'yes' ? 'text-yes' : 'text-no')}>{r.side === 'yes' ? 'Yes' : 'No'} {money(r.amount)} {r.token ?? 'USDC'}</span>
            <span className="text-muted">on</span>
            <Link href={`/markets/${r.slug}`} className="max-w-[260px] truncate text-ink-2 hover:text-ink" tabIndex={i >= rows.length ? -1 : 0}>{r.question}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
