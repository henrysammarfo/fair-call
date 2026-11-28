'use client';
import Link from 'next/link';
import { useState } from 'react';
import clsx from 'clsx';
import { Ticket, Trophy, ChevronRight } from 'lucide-react';
import { PageTitle } from '@/components/AppShell';
import { NeedSignIn } from '@/components/NeedSignIn';
import { StatusPill } from '@/components/MarketCard';
import { Button, Empty, ErrorBox, LinkButton, Skeleton, useNow, Pill } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { api, money, useApi } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import type { Position } from '@/lib/client/types';

function Row({ p, now, onCollect, busy }: { p: Position; now: number; onCollect: () => void; busy: boolean }) {
  const m = p.market; const yes = Number(p.yes), no = Number(p.no);
  const won = m.status === 'settled' && m.outcome ? Number(m.outcome === 'yes' ? p.yes : p.no) : 0;
  const lost = m.status === 'settled' && won === 0 && !p.claimed;
  return (
    <li className="card p-4 sm:p-5">
      <Link href={`/markets/${m.slug}`} className="group flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5"><StatusPill m={m} now={now} /></div>
          <h3 className="break-anywhere text-[16px] font-semibold leading-snug group-hover:text-accent sm:text-[17px]">{m.question}</h3>
          <div className="num mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-muted">
            {yes > 0 ? <span><span className="font-semibold text-yes">Yes</span> {money(p.yes)} shares</span> : null}
            {no > 0 ? <span><span className="font-semibold text-no">No</span> {money(p.no)} shares</span> : null}
            <span>Put in ${money(p.paid)}</span>
            {Number(p.gotBack) > 0 ? <span>Sold for ${money(p.gotBack)}</span> : null}
          </div>
        </div>
        <ChevronRight className="mt-1 size-5 shrink-0 text-faint" aria-hidden />
      </Link>
      {won > 0 && !p.claimed ? (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-yes-soft p-3.5 sm:flex-row sm:items-center">
          <Trophy className="size-6 text-yes" aria-hidden />
          <p className="flex-1 text-[15px] font-medium text-yes">You won <span className="num">${money(won)}</span></p>
          <Button size="sm" busy={busy} onClick={onCollect} className="!bg-yes !text-on-accent">Collect</Button>
        </div>
      ) : p.claimed ? <p className="mt-3"><Pill tone="yes">Collected ${money(p.claimed.amount)}</Pill></p> : lost ? <p className="mt-3 text-[14px] text-muted">Not this time. The answer went the other way.</p> : null}
    </li>
  );
}

export default function Bets() {
  const { reload: reloadMe } = useSession();
  const { data, error, loading, reload } = useApi<{ positions: Position[] }>('/api/positions', { refreshMs: 30000 });
  const [tab, setTab] = useState<'active' | 'done'>('active');
  const [busy, setBusy] = useState('');
  const toast = useToast(); const now = useNow(15000);
  const list = (data?.positions ?? []).filter((p) => (tab === 'active' ? p.market.status !== 'settled' : p.market.status === 'settled'));
  const toCollect = (data?.positions ?? []).filter((p) => p.market.status === 'settled' && !p.claimed && Number(p.market.outcome === 'yes' ? p.yes : p.no) > 0).length;
  async function collect(slug: string) {
    setBusy(slug);
    try { const r = await api<{ amount: string }>(`/api/markets/${slug}/collect`, { method: 'POST' }); toast(`You collected $${money(r.amount)}`); await Promise.all([reload(), reloadMe()]); }
    catch (e) { toast((e as Error).message, 'bad'); } finally { setBusy(''); }
  }
  return (
    <NeedSignIn next="/bets" why="Sign in to see your bets on any device.">
      <PageTitle title="My bets" sub="Everything you have called, and what you can collect." />
      <div role="tablist" className="mb-5 inline-flex gap-1 rounded-full bg-raised p-1">
        {(['active', 'done'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={clsx('press h-10 rounded-full px-5 text-[15px] font-semibold', tab === t ? 'bg-ink text-on-accent' : 'text-muted')}>
            {t === 'active' ? 'Active' : 'Settled'}{t === 'done' && toCollect ? <span className="num ml-2 rounded-full bg-yes px-1.5 py-0.5 text-[12px] text-on-accent">{toCollect}</span> : null}
          </button>
        ))}
      </div>
      {error && !data ? <ErrorBox message={error.message} onRetry={reload} /> : loading && !data ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 w-full rounded-[24px]" />)}</div>
      ) : list.length === 0 ? (
        <Empty icon={<Ticket className="size-7" />} title={tab === 'active' ? 'No bets yet' : 'Nothing settled yet'} text={tab === 'active' ? 'Pick a question and call it. You have practice dollars ready.' : 'When a question you bet on is decided, it shows up here.'} action={<LinkButton href="/markets">Find a question</LinkButton>} />
      ) : (
        <ul className="space-y-3">{list.map((p) => <Row key={p.market.id} p={p} now={now} busy={busy === p.market.slug} onCollect={() => collect(p.market.slug)} />)}</ul>
      )}
    </NeedSignIn>
  );
}
