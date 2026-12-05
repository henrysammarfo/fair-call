'use client';
import Link from 'next/link';
import { useState } from 'react';
import clsx from 'clsx';
import { Ticket, Trophy, ChevronRight, Undo2, Sparkles, ArrowUpRight } from '@/components/icons';
import { Stack } from '@/components/motion';
import { NeedSignIn } from '@/components/NeedSignIn';
import { CatTile } from '@/components/Brand';
import { Button, Empty, ErrorBox, LinkButton, useNow, Pill } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { api, money, timeLeft, useApi } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import { useMarkets } from '@/lib/client/markets';
import { toMarket, explorer, type Market, type MyTicket, type Ticket as TicketT } from '@/lib/client/types';
import { betPayout } from '@/lib/ticket-math';
import { waitForSolflare, connect, signAndSend } from '@/lib/client/wallet';

/* Fair Call's position row, fed by Ticket's stakes (one row per ticket and side) joined to the live ticket list. */
type Position = { market: Market; yes: string; no: string; paid: string; claimed: { amount: string; sig: string } | null; stakes: { side: 'yes' | 'no'; sig: string }[] };
function positions(rows: MyTicket[], tickets: TicketT[]): Position[] {
  const by = new Map(tickets.map((t) => [t.slug, t]));
  const out = new Map<string, Position>();
  for (const r of rows) {
    const t = by.get(r.slug); if (!t) continue;
    const p = out.get(r.slug) ?? { market: toMarket(t), yes: '0', no: '0', paid: '0', claimed: null, stakes: [] };
    if (r.side === 'yes') p.yes = String(BigInt(p.yes) + BigInt(r.staked)); else p.no = String(BigInt(p.no) + BigInt(r.staked));
    p.paid = String(BigInt(p.paid) + BigInt(r.staked));
    if (r.payout) p.claimed = { amount: r.payout.amount, sig: r.payout.sig };
    for (const sig of r.sigs ?? []) if (sig && !p.stakes.some((x) => x.sig === sig)) p.stakes.push({ side: r.side, sig });
    out.set(r.slug, p);
  }
  return [...out.values()];
}

const done = (p: Position) => p.market.status === 'settled' || p.market.status === 'review';
const refundable = (p: Position) => p.market.status === 'review' && !p.claimed;
/** pm-AMM claim_bet on today's totals: pot x your stake / that side's total (moves as people stake). */
const couldWin = (p: Position) => {
  const t = p.market.ticket; const pot = BigInt(t.pot), y = BigInt(p.yes), n = BigInt(p.no);
  return Number((y > 0n ? betPayout(pot, y, BigInt(t.yesTotal), 0n, 0n) : 0n) + (n > 0n ? betPayout(pot, n, BigInt(t.noTotal), 0n, 0n) : 0n));
};

function Row({ p, now, onCollect, busy }: { p: Position; now: number; onCollect: () => void; busy: boolean }) {
  const m = p.market; const yes = Number(p.yes), no = Number(p.no);
  const won = m.status === 'settled' && m.outcome ? Number(m.outcome === 'yes' ? p.yes : p.no) : 0;
  const canBack = refundable(p);
  const lost = m.status === 'settled' && won === 0 && !p.claimed;
  const refunded = m.status === 'review';
  const side = yes > 0 && no > 0 ? 'both' : yes > 0 ? 'yes' : 'no';
  const left = timeLeft(m.deadline, now);
  const chip = m.status === 'settled' ? (m.outcome === 'yes' ? 'Answer Yes' : 'Answer No') : refunded ? 'Refunded' : m.status === 'deciding' ? 'Waiting for result' : left ? `${left} left` : 'Result due';
  const cw = couldWin(p) / 1e6;
  return (
    <div className="rounded-[16px] bg-white p-4 ring-1 ring-black/[.06] sm:p-5">
      <p className="-mt-1 mb-3 flex items-center justify-between font-mono text-[11.5px] text-[#6b6b73]"><span className="num">#{m.slug.slice(-4).toUpperCase()}</span><span className="font-sans text-[12.5px] font-medium text-[#27272a]">{m.category}</span></p>
      <Link href={`/now/${m.slug}`} className="group flex items-start gap-3">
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
      {p.stakes.length ? (
        <div className="mt-3 flex flex-wrap gap-2 pl-[52px]">
          {p.stakes.map((st) => (
            <a key={st.sig} href={explorer('tx', st.sig)} target="_blank" rel="noreferrer noopener" className="inline-flex h-10 items-center gap-1 rounded-full bg-well px-3.5 text-[13.5px] font-medium text-ink">
              {p.stakes.length > 1 ? (st.side === 'yes' ? 'Your stake on Yes' : 'Your stake on No') : 'Your stake'}
              <ArrowUpRight className="size-3.5" glow={false} />
            </a>
          ))}
        </div>
      ) : null}
      {(won > 0 || canBack) && !p.claimed ? (
        <div className="mt-3 flex items-center gap-3 rounded-[14px] bg-yes-soft p-3">
          <Trophy className="size-5 shrink-0 text-yes" aria-hidden />
          <p className="flex-1 text-[14.5px] font-medium text-yes">{won > 0 ? 'You called it. Your winnings are ready.' : 'No result landed in time. Your stake is ready to come back.'}</p>
          <Button size="sm" busy={busy} onClick={onCollect} variant="yes">Collect</Button>
        </div>
      ) : p.claimed ? (
        <p className="mt-3 pl-[52px]">{refunded ? <Pill tone="warn"><Undo2 className="size-3.5" aria-hidden />${money(p.claimed.amount)} back in your balance</Pill> : <a href={explorer('tx', p.claimed.sig)} target="_blank" rel="noreferrer"><Pill tone="yes">Collected ${money(p.claimed.amount)}</Pill></a>}</p>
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

export function TicketsView() {
  const { me, reload: reloadMe } = useSession();
  const mineR = useApi<{ tickets: MyTicket[] }>(me ? '/api/my/tickets' : null, { refreshMs: 30000 });
  const list_ = useMarkets('open', 'All', '', 30000);
  const data = mineR.data && list_.tickets ? { positions: positions(mineR.data.tickets, list_.tickets) } : undefined;
  const error = mineR.error ?? list_.error; const loading = mineR.loading || list_.loading;
  const reload = async () => { await Promise.all([mineR.reload(), list_.reload()]); };
  const [tab, setTab] = useState<'active' | 'done'>('active');
  const [busy, setBusy] = useState('');
  const toast = useToast(); const now = useNow(15000);
  const all = data?.positions ?? [];
  const list = all.filter((p) => (tab === 'active' ? !done(p) : done(p)));
  const toCollect = all.filter((p) => (p.market.status === 'settled' && !p.claimed && Number(p.market.outcome === 'yes' ? p.yes : p.no) > 0) || refundable(p)).length;
  const inPlay = all.filter((p) => !done(p)).reduce((s, p) => s + Number(p.paid), 0);
  const potential = all.filter((p) => !done(p)).reduce((s, p) => s + couldWin(p), 0);
  const back = all.reduce((s, p) => s + (p.claimed ? Number(p.claimed.amount) : 0), 0);
  async function collect(slug: string) {
    setBusy(slug);
    try {
      if (me?.signsWith === 'solflare') {
        const w = await waitForSolflare(); if (!w) throw new Error('Open Solflare to collect.');
        const acc = await connect(w); const { tx } = await api<{ tx: string }>(`/api/tickets/${slug}/collect-tx`, { method: 'POST', json: {} });
        await signAndSend(w, acc, tx); toast('Collected. It is in your wallet.');
      } else { const r = await api<{ amount?: string }>(`/api/tickets/${slug}/collect`, { method: 'POST', json: {} }); toast(r.amount ? `You collected $${money(r.amount)}` : 'Collected'); }
      await Promise.all([reload(), reloadMe()]);
    }
    catch (e) { toast((e as Error).message, 'bad'); } finally { setBusy(''); }
  }
  return (
    <NeedSignIn next="/tickets" why="Sign in to see your tickets on any device.">
      {/* 60fps: giant pale wordmark, a thin nav line with counts, centred tagline with a sparkle, then image tiles as filters. */}
      <div className="-mx-4 overflow-hidden px-4 sm:mx-0 sm:px-0">
        <p className="fps-giant select-none text-center text-[clamp(84px,21vw,300px)]" aria-hidden>TICKETS</p>
        <h1 className="sr-only">My tickets</h1>
        <div className="flex items-center justify-between border-b border-black/[.08] pb-3 pt-1">
          <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[.12em] text-[#5c5c64]"><span className="grid size-6 place-items-center rounded-[7px] bg-black font-[family-name:var(--font-archivo)] text-[10px] font-extrabold text-white">TK</span>test USDC · devnet</span>
          <span className="flex items-center gap-1.5">{[['/now', 'Now'], ['/numbers', 'Numbers']].map(([h, l]) => <Link key={h} href={h} className="inline-flex h-8 items-center gap-1 rounded-full bg-white px-3 text-[13px] font-medium text-[#18181b] ring-1 ring-black/[.08] hover:ring-black/25">{l}<ArrowUpRight className="size-3.5" glow={false} /></Link>)}</span>
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-2">
          {([['In play', data ? `$${money(inPlay)}` : '·', 'text-[#18181b]'], ['Could win', data ? `$${money(Math.round(potential))}` : '·', 'text-[#15803d]'], ['Paid back', data ? `$${money(back)}` : '·', 'text-[#18181b]']] as const).map(([l, v, c]) => (
            <div key={l} className="min-w-0 rounded-[16px] bg-white px-3 py-3 ring-1 ring-black/[.07] shadow-[0_6px_16px_-12px_rgb(0_0_0/.35)]">
              <dt className="font-mono text-[10px] uppercase tracking-[.1em] text-[#5c5c64]">{l}</dt>
              <dd className={clsx('num mt-1.5 truncate text-[clamp(18px,5.6vw,26px)] font-semibold leading-none tracking-[-0.02em] [font-variant-numeric:tabular-nums]', c)}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="relative mx-auto mt-8 max-w-[300px] text-center text-[17px] font-medium leading-[1.35] text-[#3f3f46]">Every side you picked,<br />and what it pays back<Sparkles className="absolute -right-4 -top-5 size-6 text-[#f5b301]" style={{ ['--icon-accent' as string]: '#f5b301' }} /></p>
        <div className="mt-7 grid grid-cols-3 gap-2 pb-1 sm:flex">
          {([['active', 'Active', all.filter((p) => !done(p)).length, Ticket, 'linear-gradient(160deg,#111,#2b2b33)'], ['done', 'Settled', all.filter(done).length, Trophy, 'linear-gradient(160deg,#0b3d2a,#14532d)']] as const).map(([v, l, n, Ic, bg]) => (
            <button key={v} onClick={() => setTab(v)} aria-pressed={tab === v} className={clsx('min-w-0 rounded-[14px] bg-white sm:w-[120px] sm:shrink-0 p-1 text-center ring-1 transition-shadow', tab === v ? 'ring-black/60 shadow-[0_8px_20px_-10px_rgb(0_0_0/.4)]' : 'ring-black/[.07]')}>
              <span className="relative grid h-[64px] place-items-center rounded-[10px] text-white" style={{ background: bg }}><Ic className="size-7" /><sup className="absolute right-1.5 top-2 font-mono text-[10px] text-white/70">{n}</sup></span>
              <span className="mt-1.5 block pb-1 text-[13px] font-medium">{l}{v === 'done' && toCollect ? <span className="num ml-1 rounded-full bg-[#15803d] px-1.5 text-[10.5px] text-white">{toCollect}</span> : null}</span>
            </button>
          ))}
          <Link href="/now" className="min-w-0 rounded-[14px] bg-[#f4f4f5] sm:w-[120px] sm:shrink-0 p-1 text-center ring-1 ring-black/[.05]"><span className="grid h-[64px] place-items-center text-[12.5px] text-[#52525b]">Find a<br />ticket →</span><span className="mt-1.5 block pb-1 text-[13px] font-medium">New ticket</span></Link>
        </div>
      </div>
      <div className="h-5" />
      {error && !data ? <ErrorBox message={error.message} onRetry={reload} /> : loading && !data ? (
        <div className="grid gap-3 lg:grid-cols-2">{[0, 1, 2, 3].map((i) => <RowSkeleton key={i} />)}</div>
      ) : list.length === 0 ? (
        <Empty icon={<Ticket className="size-7" />} title={tab === 'active' ? 'No tickets yet' : 'Nothing settled yet'} text={tab === 'active' ? 'Pick a ticket that ends today. Your test USDC is ready.' : 'When a ticket you picked is settled, it shows up here.'} action={<LinkButton href="/now">Find a ticket</LinkButton>} />
      ) : (
        <Stack className="lg:grid-cols-2 gap-3" items={list.map((p) => ({ id: p.market.id, p }))} render={({ p }) => <Row p={p} now={now} busy={busy === p.market.slug} onCollect={() => collect(p.market.slug)} />} />
      )}
    </NeedSignIn>
  );
}
