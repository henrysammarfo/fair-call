'use client';
import Link from 'next/link';
import { useState } from 'react';
import clsx from 'clsx';
import { Ticket, Trophy, ChevronRight, Undo2 } from 'lucide-react';
import { Segmented, Stack } from '@/components/motion';
import { PageTitle } from '@/components/AppShell';
import { NeedSignIn } from '@/components/NeedSignIn';
import { CatTile } from '@/components/Brand';
import { Button, Empty, ErrorBox, LinkButton, useNow, Pill } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { api, money, timeLeft, useApi } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import type { Position } from '@/lib/client/types';

const done = (p: Position) => p.market.status === 'settled' || p.market.status === 'review';
/** Winners share the pot, so a stake pays back roughly stake divided by that side's chance. */
const couldWin = (p: Position) => {
  const y = Number(p.yes), n = Number(p.no), c = p.market.price_yes_bps / 10000;
  return (y > 0 ? y / Math.max(0.01, c) : 0) + (n > 0 ? n / Math.max(0.01, 1 - c) : 0);
};

function Row({ p, now, onCollect, busy }: { p: Position; now: number; onCollect: () => void; busy: boolean }) {
  const m = p.market; const yes = Number(p.yes), no = Number(p.no);
  const won = m.status === 'settled' && m.outcome ? Number(m.outcome === 'yes' ? p.yes : p.no) : 0;
  const lost = m.status === 'settled' && won === 0 && !p.claimed;
  const refunded = m.status === 'review';
  const side = yes > 0 && no > 0 ? 'both' : yes > 0 ? 'yes' : 'no';
  const left = timeLeft(m.deadline, now);
  const chip = m.status === 'settled' ? (m.outcome === 'yes' ? 'Answer Yes' : 'Answer No') : refunded ? 'Refunded' : m.status === 'deciding' ? 'Referee working' : left ? `${left} left` : 'Waiting for verdict';
  const cw = couldWin(p) / 1e6;
  return (
    <div className="spotlight rounded-[20px] bg-card p-4 shadow-[var(--shadow-soft)] sm:p-5">
      <Link href={`/markets/${m.slug}`} className="group flex items-start gap-3">
        <CatTile category={m.category} size={40} />
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className={clsx('rounded-full px-2 py-0.5 text-[12px] font-semibold', side === 'yes' ? 'bg-yes-soft text-yes' : side === 'no' ? 'bg-no-soft text-no' : 'bg-raised text-ink-2')}>{side === 'both' ? 'Both sides' : side === 'yes' ? 'Yes' : 'No'}</span>
            <span className="rounded-full bg-well px-2 py-0.5 font-mono text-[11px] uppercase tracking-[.06em] text-muted">{chip}</span>
          </div>
          <h3 className="break-anywhere line-clamp-2 text-[16px] font-semibold leading-snug group-hover:text-ink-2">{m.question}</h3>
        </div>
        <ChevronRight className="mt-1 size-5 shrink-0 text-faint" aria-hidden />
      </Link>
      <div className="mt-3 flex items-baseline gap-2 pl-[52px] font-mono text-[13px]">
        <span className="num text-ink-2">${money(p.paid)}</span>
        <span className="text-faint" aria-hidden>→</span>
        <span className="num text-[15px] font-semibold">
          {refunded ? <span className="text-warn">refunded</span> : won > 0 ? <span className="text-yes">won</span> : lost ? <span className="text-muted">lost</span> : done(p) ? 'settled' : <span className="text-yes">${cw >= 1000 ? Math.round(cw) : cw.toFixed(2)}</span>}
        </span>
        {!done(p) ? <span className="text-[11px] text-muted">if you are right</span> : null}
      </div>
      {won > 0 && !p.claimed ? (
        <div className="mt-3 flex items-center gap-3 rounded-[14px] bg-yes-soft p-3">
          <Trophy className="size-5 shrink-0 text-yes" aria-hidden />
          <p className="flex-1 text-[14.5px] font-medium text-yes">You called it. Your winnings are ready.</p>
          <Button size="sm" busy={busy} onClick={onCollect} variant="yes">Collect</Button>
        </div>
      ) : p.claimed ? (
        <p className="mt-3 pl-[52px]">{refunded ? <Pill tone="warn"><Undo2 className="size-3.5" aria-hidden />${money(p.claimed.amount)} back in your balance</Pill> : <Pill tone="yes">Collected ${money(p.claimed.amount)}</Pill>}</p>
      ) : null}
    </div>
  );
}

function Stat({ label, value, tone, raised }: { label: string; value: string | null; tone?: string; raised?: boolean }) {
  return (
    <div className={clsx('min-w-0 rounded-[20px] p-5', raised ? 'bg-raised shadow-[var(--shadow-lift)]' : 'bg-card shadow-[var(--shadow-soft)]')}>
      <p className="eyebrow">{label}</p>
      {value === null ? <div className="skeleton mt-3 h-10 w-28" /> : <p className={clsx('num mt-3 truncate text-[40px] font-semibold leading-none tracking-[-0.04em]', tone)}>{value}</p>}
    </div>
  );
}

function RowSkeleton() {
  return (
    <div className="rounded-[20px] bg-card p-4 shadow-[var(--shadow-soft)] sm:p-5" aria-hidden>
      <div className="flex gap-3"><div className="skeleton size-10 rounded-xl" /><div className="flex-1"><div className="skeleton h-4 w-24" /><div className="skeleton mt-2 h-4 w-full" /></div></div>
      <div className="skeleton ml-[52px] mt-3 h-4 w-40" />
    </div>
  );
}

export default function Bets() {
  const { reload: reloadMe } = useSession();
  const { data, error, loading, reload } = useApi<{ positions: Position[] }>('/api/positions', { refreshMs: 30000 });
  const [tab, setTab] = useState<'active' | 'done'>('active');
  const [busy, setBusy] = useState('');
  const toast = useToast(); const now = useNow(15000);
  const all = data?.positions ?? [];
  const list = all.filter((p) => (tab === 'active' ? !done(p) : done(p)));
  const toCollect = all.filter((p) => p.market.status === 'settled' && !p.claimed && Number(p.market.outcome === 'yes' ? p.yes : p.no) > 0).length;
  const inPlay = all.filter((p) => !done(p)).reduce((s, p) => s + Number(p.paid), 0);
  const potential = all.filter((p) => !done(p)).reduce((s, p) => s + couldWin(p), 0);
  const back = all.reduce((s, p) => s + (p.claimed ? Number(p.claimed.amount) : 0), 0);
  async function collect(slug: string) {
    setBusy(slug);
    try { const r = await api<{ amount: string }>(`/api/markets/${slug}/collect`, { method: 'POST' }); toast(`You collected $${money(r.amount)}`); await Promise.all([reload(), reloadMe()]); }
    catch (e) { toast((e as Error).message, 'bad'); } finally { setBusy(''); }
  }
  return (
    <NeedSignIn next="/bets" why="Sign in to see your bets on any device.">
      <PageTitle title="My bets" sub="Everything you have called, and what you can collect." />
      <div className="mb-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
        <Stat raised label="In play" value={data ? `$${money(inPlay)}` : null} />
        <Stat label="Could win" tone="text-yes" value={data ? `$${money(Math.round(potential))}` : null} />
        <Stat label="Paid back" value={data ? `$${money(back)}` : null} />
      </div>
      <Segmented id="bets" className="mb-5" value={tab} onChange={setTab} options={[
        { value: 'active', label: <>Active<span className="num rounded-full bg-well px-1.5 text-[11px] text-muted">{all.filter((p) => !done(p)).length}</span></> },
        { value: 'done', label: <>Settled{toCollect ? <span className="num rounded-full bg-yes px-1.5 text-[11px] text-on-accent">{toCollect}</span> : <span className="num rounded-full bg-well px-1.5 text-[11px] text-muted">{all.filter(done).length}</span>}</> },
      ]} />
      {error && !data ? <ErrorBox message={error.message} onRetry={reload} /> : loading && !data ? (
        <div className="grid gap-3 lg:grid-cols-2">{[0, 1, 2, 3].map((i) => <RowSkeleton key={i} />)}</div>
      ) : list.length === 0 ? (
        <Empty icon={<Ticket className="size-7" />} title={tab === 'active' ? 'No bets yet' : 'Nothing settled yet'} text={tab === 'active' ? 'Pick a market that ends today. You have practice dollars ready.' : 'When a question you bet on is decided, it shows up here.'} action={<LinkButton href="/markets">Find a market</LinkButton>} />
      ) : (
        <Stack className="lg:grid-cols-2 gap-3" items={list.map((p) => ({ id: p.market.id, p }))} render={({ p }) => <Row p={p} now={now} busy={busy === p.market.slug} onCollect={() => collect(p.market.slug)} />} />
      )}
    </NeedSignIn>
  );
}
