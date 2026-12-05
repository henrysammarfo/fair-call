'use client';
import clsx from 'clsx';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { TrendingUp, ScrollText, Landmark, Trophy, Ticket as TicketIcon, ShieldAlert, ExternalLink } from '@/components/icons';
import { money, pct } from '@/lib/client/api';
import type { Ticket } from '@/lib/client/types';
import { explorer } from '@/lib/client/types';

export const CAT_ICON: Record<string, typeof TrendingUp> = { Crypto: TrendingUp, Prints: ScrollText, Rates: Landmark, Esports: Trophy, Combo: TicketIcon };
export const LANE_WORD: Record<Ticket['lane'], string> = { price: 'Pyth price, settled by anyone', official: 'Official source, hash on chain', combo: 'Two legs, settled on chain' };

const MIN = 60_000, HOUR = 60 * MIN;
/** "closes in 2 h 10 min" / "closed" — always with a clock time the user can check. */
export function closesWords(iso: string, now: number) {
  const ms = new Date(iso).getTime() - now;
  if (ms <= 0) return 'closed';
  if (ms < HOUR) return `closes in ${Math.max(1, Math.floor(ms / MIN))} min`;
  if (ms < 48 * HOUR) return `closes in ${Math.floor(ms / HOUR)} h ${Math.floor((ms % HOUR) / MIN)} min`;
  return `closes in ${Math.floor(ms / (24 * HOUR))} days`;
}
export const clock = (iso: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(iso)) + ' UTC';

export const shortClock = (iso: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(iso)) + ' UTC';

export function statusWord(t: Pick<Ticket, 'status' | 'outcome'>) {
  switch (t.status) {
    case 'open': return { word: 'Open', tone: 'yes' as const };
    case 'live': return { word: 'Waiting for the result', tone: 'accent' as const };
    case 'resolved': return { word: 'Result in, paying out', tone: 'accent' as const };
    case 'settled': return { word: t.outcome === 'yes' ? 'Settled Yes' : 'Settled No', tone: t.outcome === 'yes' ? ('yes' as const) : ('no' as const) };
    case 'refunding': return { word: 'Refunding every stake', tone: 'warn' as const };
    case 'voided': return { word: 'Voided, stakes refunded', tone: 'warn' as const };
    default: return { word: 'Setting up', tone: 'neutral' as const };
  }
}
export function Tone({ tone, children, className }: { tone: 'yes' | 'no' | 'accent' | 'warn' | 'neutral'; children: ReactNode; className?: string }) {
  const c = { yes: 'bg-yes-soft text-yes', no: 'bg-no-soft text-no', accent: 'bg-accent-soft text-accent-ink', warn: 'bg-warn-soft text-warn', neutral: 'bg-well text-muted' }[tone];
  return <span className={clsx('inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[12.5px] font-semibold', c, className)}>{children}</span>;
}
export function CatChip({ category }: { category: string }) {
  const I = CAT_ICON[category] ?? TicketIcon;
  return <span className="fci-tile grid size-9 shrink-0 place-items-center rounded-[12px]"><I className="size-[18px]" /></span>;
}
/** The Yes/No split as two filled halves. */
export function Split({ bps, className }: { bps: number; className?: string }) {
  const y = Math.min(99, Math.max(1, Math.round(bps / 100)));
  return (
    <div className={clsx('flex h-2 w-full gap-1 overflow-hidden rounded-full', className)} aria-label={`${y}% of the pot is on Yes`} role="img">
      <span className="h-full rounded-full bg-yes transition-[width] duration-500" style={{ width: `${y}%` }} />
      <span className="h-full flex-1 rounded-full bg-no/80" />
    </div>
  );
}
export const yesPct = (t: Ticket) => pct(t.yesBps);
export const potWords = (t: Ticket) => `$${money(t.pot)}`;

export function RiskNote({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <p className={clsx('flex gap-2.5 rounded-[16px] bg-warn-soft/60 p-3.5 text-[13px] leading-[1.45] text-ink-2', className)} role="note">
      <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
      <span>{compact ? 'You can only lose what you stake. Devnet test money. Not audited.' : <>You can only lose what you stake, nothing more. Ticket runs on Solana <b>devnet</b> with test money (mUSDC) that has no cash value. The contracts are <b>not audited</b>. You are responsible for your own tickets; only stake what you are happy to lose.</>}</span>
    </p>
  );
}
export function TxLink({ sig, label }: { sig: string | null; label: string }) {
  if (!sig) return null;
  return <a href={explorer('tx', sig)} target="_blank" rel="noreferrer" className="press inline-flex min-h-9 items-center gap-1.5 rounded-full bg-well px-3 text-[12.5px] font-medium text-ink-2 hover:text-ink">{label}<ExternalLink className="size-3.5" /></a>;
}
export function Back({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="press -ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-[15px] font-medium text-muted hover:text-ink">← {label}</Link>;
}
