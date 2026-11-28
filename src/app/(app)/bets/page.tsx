'use client';
import Link from 'next/link';
import { useState } from 'react';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { Ticket, Trophy, ChevronRight, Undo2, Wallet, Sparkles } from 'lucide-react';
import { PageTitle } from '@/components/AppShell';
import { NeedSignIn } from '@/components/NeedSignIn';
import { StatusPill } from '@/components/MarketCard';
import { CatTile } from '@/components/Brand';
import { Button, Empty, ErrorBox, LinkButton, Skeleton, useNow, Pill } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { api, money, useApi } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import type { Position } from '@/lib/client/types';

const done = (p: Position) => p.market.status === 'settled' || p.market.status === 'review';
/** Winners share the pot, so a stake pays back roughly stake divided by that side's chance. */
const couldWin = (p: Position) => {
  const y = Number(p.yes), n = Number(p.no), c = p.market.price_yes_bps / 10000;
  return (y > 0 ? y / Math.max(0.01, c) : 0) + (n > 0 ? n / Math.max(0.01, 1 - c) : 0);
};

function Row({ p, now, onCollect, busy, i }: { p: Position; now: number; onCollect: () => void; busy: boolean; i: number }) {
  const m = p.market; const yes = Number(p.yes), no = Number(p.no);
  const won = m.status === 'settled' && m.outcome ? Number(m.outcome === 'yes' ? p.yes : p.no) : 0;
  const lost = m.status === 'settled' && won === 0 && !p.claimed;
  const refunded = m.status === 'review';
  const side = yes > 0 && no > 0 ? 'both' : yes > 0 ? 'yes' : 'no';
  const chance = side === 'no' ? 100 - Math.round(m.price_yes_bps / 100) : Math.round(m.price_yes_bps / 100);
  return (
    <motion.li initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.04, duration: 0.35 }} className="card lift p-4 sm:p-5">
      <Link href={`/markets/${m.slug}`} className="group flex items-start gap-3.5">
        <CatTile category={m.category} size={48} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2"><StatusPill m={m} now={now} /></div>
          <h3 className="break-anywhere text-[16px] font-semibold leading-snug group-hover:text-accent sm:text-[17px]">{m.question}</h3>
        </div>
        <ChevronRight className="mt-1 size-5 shrink-0 text-faint" aria-hidden />
      </Link>
      <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-well/60 p-3 hairline">
        <div className="min-w-0">
          <p className="text-[12px] text-muted">Your call</p>
          <p className={clsx('mt-0.5 text-[15px] font-semibold', side === 'yes' ? 'text-yes' : side === 'no' ? 'text-no' : 'text-ink')}>{side === 'both' ? 'Both sides' : side === 'yes' ? 'Yes' : 'No'}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[12px] text-muted">Put in</p>
          <p className="num mt-0.5 text-[15px] font-semibold">${money(p.paid)}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[12px] text-muted">{done(p) ? 'Result' : 'Could win'}</p>
          <p className="num mt-0.5 text-[15px] font-semibold">
            {refunded ? 'Refunded' : won > 0 ? <span className="text-yes">Won</span> : lost ? <span className="text-muted">Lost</span> : done(p) ? 'Settled' : <>${couldWin(p) / 1e6 >= 1000 ? Math.round(couldWin(p) / 1e6) : (couldWin(p) / 1e6).toFixed(2)} <span className="text-[12px] font-normal text-muted">at {chance}%</span></>}
          </p>
        </div>
      </div>
      {won > 0 && !p.claimed ? (
        <div className="mt-3 flex flex-col gap-3 rounded-2xl bg-yes-soft p-3.5 sm:flex-row sm:items-center">
          <Trophy className="size-6 text-yes" aria-hidden />
          <p className="flex-1 text-[15px] font-medium text-yes">You called it. Your winnings are ready.</p>
          <Button size="sm" busy={busy} onClick={onCollect} variant="yes">Collect</Button>
        </div>
      ) : p.claimed ? (
        <p className="mt-3">{refunded ? <Pill tone="warn"><Undo2 className="size-3.5" aria-hidden />${money(p.claimed.amount)} back in your balance</Pill> : <Pill tone="yes">Collected ${money(p.claimed.amount)}</Pill>}</p>
      ) : lost ? <p className="mt-3 text-[14px] text-muted">Not this time. The answer went the other way.</p> : null}
    </motion.li>
  );
}

function Stat({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone?: string }) {
  return (
    <div className="card min-w-0 p-4">
      <div className="flex items-center gap-2 text-[13px] text-muted"><span className={clsx('grid size-7 place-items-center rounded-lg bg-well', tone)}>{icon}</span>{label}</div>
      <p className="num display mt-2 truncate text-[24px] font-semibold sm:text-[28px]">{value}</p>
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
      <div className="mb-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">
        <Stat icon={<Wallet className="size-4 text-accent" aria-hidden />} label="In play" value={data ? `$${money(inPlay)}` : '...'} />
        <Stat icon={<Sparkles className="size-4 text-yes" aria-hidden />} label="Could win" value={data ? `$${money(Math.round(potential))}` : '...'} />
        <Stat icon={<Trophy className="size-4 text-warn" aria-hidden />} label="Paid back" value={data ? `$${money(back)}` : '...'} />
      </div>
      <div role="tablist" className="mb-5 inline-flex gap-1 rounded-full bg-raised p-1 hairline">
        {(['active', 'done'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={clsx('press h-10 rounded-full px-5 text-[15px] font-semibold', tab === t ? 'bg-ink text-on-accent' : 'text-muted')}>
            {t === 'active' ? 'Active' : 'Settled'}{t === 'done' && toCollect ? <span className="num ml-2 rounded-full bg-yes px-1.5 py-0.5 text-[12px] text-on-accent">{toCollect}</span> : null}
          </button>
        ))}
      </div>
      {error && !data ? <ErrorBox message={error.message} onRetry={reload} /> : loading && !data ? (
        <div className="grid gap-3 lg:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-44 w-full rounded-[24px]" />)}</div>
      ) : list.length === 0 ? (
        <Empty icon={<Ticket className="size-7" />} title={tab === 'active' ? 'No bets yet' : 'Nothing settled yet'} text={tab === 'active' ? 'Pick a question and call it. You have practice dollars ready.' : 'When a question you bet on is decided, it shows up here.'} action={<LinkButton href="/markets">Find a question</LinkButton>} />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">{list.map((p, i) => <Row key={p.market.id} i={i} p={p} now={now} busy={busy === p.market.slug} onCollect={() => collect(p.market.slug)} />)}</ul>
      )}
    </NeedSignIn>
  );
}
