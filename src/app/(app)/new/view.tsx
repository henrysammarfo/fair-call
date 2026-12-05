'use client';
import { USDC_MINT, mintExplorer, shortMint } from '@/lib/tokens';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Lock, ShieldCheck, X } from '@/components/icons';
import { LogoMark } from '@/components/Logo';
import { NeedSignIn } from '@/components/NeedSignIn';
import { useToast } from '@/components/Toast';
import { useNow, ErrorBox, Skeleton } from '@/components/ui';
import { api, useApi } from '@/lib/client/api';
import type { Ticket } from '@/lib/client/types';

/* /new is Fair Call's /make page (film aura intro, mk-card approval card with labelled cells, Cancel · Approve and lock)
   with the chat swapped for a two-leg picker: Ticket combos join two open tickets and pay only if both hit. */

const clock = (iso: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(iso)) + ' UTC';
const LOCK_STEPS = ['Checking both legs', 'Writing the combo rule to Solana', 'Opening the combo'];
type Leg = { t: Ticket; side: 1 | 2 } | null;

function Cell({ k, children }: { k: string; children: React.ReactNode }) {
  return <div className="mk-cell grid gap-1 px-4 py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-4"><p className="font-mono text-[10.5px] uppercase tracking-[.1em] text-muted sm:pt-0.5">{k}</p><div className="min-w-0 text-[14.5px] leading-[1.5] text-ink">{children}</div></div>;
}

function LegCard({ n, legs, value, other, onChange }: { n: 1 | 2; legs: Ticket[]; value: Leg; other: Leg; onChange: (l: Leg) => void }) {
  return (
    <section className="mk-card overflow-hidden rounded-[22px]" aria-label={`Leg ${n}`}>
      <div className="flex items-center gap-2 px-4 pb-2 pt-3.5">
        <p className="text-[16px] font-semibold text-ink">Leg {n}</p>
        <span className="ml-auto rounded-full bg-well px-2.5 py-1 text-[12px] font-medium text-muted">{value ? 'Picked' : 'Pick one'}</span>
      </div>
      <p className="px-4 pb-3 text-[12.5px] text-muted">Pick a ticket, then Yes or No.</p>
      {legs.filter((t) => t.id !== other?.t.id).map((t) => {
        const on = value?.t.id === t.id;
        return (
          <div key={t.id} className="mk-cell px-4 py-3">
            <button type="button" onClick={() => onChange(on ? null : { t, side: 1 })} aria-pressed={on} className="press flex w-full items-start gap-3 text-left">
              <span className="min-w-0 flex-1"><span className="block font-mono text-[10.5px] uppercase tracking-[.1em] text-muted">{t.category} · closes {clock(t.closesAt)}</span><span className={clsx('mt-1 block text-[14.5px] leading-snug [overflow-wrap:anywhere]', on ? 'font-semibold text-ink' : 'text-ink-2')}>{t.title}</span></span>
            </button>
            <AnimatePresence initial={false}>{on ? (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="grid grid-cols-2 gap-2 pt-3" role="radiogroup" aria-label="Your side">
                  {([1, 2] as const).map((s) => (
                    <button type="button" key={s} role="radio" aria-checked={value?.side === s} onClick={() => onChange({ t, side: s })}
                      className={clsx('h-10 rounded-full text-[14.5px] font-semibold', value?.side === s ? (s === 1 ? 'bg-yes text-black' : 'bg-no text-black') : 'bg-well text-ink-2')}>{s === 1 ? 'Yes' : 'No'}</button>
                  ))}
                </div>
              </motion.div>) : null}</AnimatePresence>
          </div>
        );
      })}
      {legs.length === 0 ? <p className="mk-cell px-4 py-3 text-[14px] text-muted">No ticket is open for a combo right now. New ones open through the day.</p> : null}
    </section>
  );
}

export function NewView() {
  const router = useRouter(); const toast = useToast(); const now = useNow(30000);
  const { data, error, reload } = useApi<{ tickets: Ticket[] }>('/api/tickets', { refreshMs: 30000 });
  const [a, setA] = useState<Leg>(null); const [b, setB] = useState<Leg>(null);
  const [state, setState] = useState<'pending' | 'locking' | 'locked'>('pending'); const [step, setStep] = useState(0); const [slug, setSlug] = useState('');
  const legs = useMemo(() => (data?.tickets ?? []).filter((t) => t.lane !== 'combo' && t.status === 'open' && +new Date(t.closesAt) - now > 10 * 60_000), [data, now]);
  const closes = a && b ? (+new Date(a.t.closesAt) < +new Date(b.t.closesAt) ? a.t.closesAt : b.t.closesAt) : null;
  const result = a && b ? (+new Date(a.t.resolvesAt) > +new Date(b.t.resolvesAt) ? a.t.resolvesAt : b.t.resolvesAt) : null;

  async function approve() {
    if (!a || !b) return;
    setState('locking'); setStep(0);
    const iv = setInterval(() => setStep((s) => Math.min(s + 1, LOCK_STEPS.length - 1)), 2200);
    try {
      const r = await api<{ slug: string }>('/api/combos', { method: 'POST', json: { legA: a.t.id, legB: b.t.id, sideA: a.side, sideB: b.side } });
      clearInterval(iv); setSlug(r.slug); setState('locked'); toast('Locked. Your combo is live.');
    } catch (e) { clearInterval(iv); setState('pending'); toast((e as Error).message || 'Try again.', 'bad'); }
  }
  const side = (l: NonNullable<Leg>) => <><i className={clsx('mr-2 inline-block size-2 rounded-full align-middle', l.side === 1 ? 'bg-yes' : 'bg-no')} /><b className="font-semibold">{l.side === 1 ? 'Yes' : 'No'}</b> · {l.t.title}</>;

  return (
    <NeedSignIn next="/new" why="Sign in to make a combo. It takes a few seconds with Google, email or Solflare.">
      <div className="mx-auto max-w-[820px] pb-28 lg:pb-0">
        <section className="film-aura on-art relative -mx-1 mb-5 overflow-hidden rounded-[28px] px-5 pb-6 pt-7 text-white sm:px-8 sm:pt-10">
          <p className="inline-flex h-9 items-center gap-2 rounded-full bg-black/25 pl-1 pr-3.5 text-[12.5px] text-white/90 ring-1 ring-white/15 backdrop-blur"><LogoMark className="size-7" />Combo desk · live</p>
          <h1 className="mt-5 text-[40px] font-medium leading-[1] tracking-[-0.04em] sm:text-[56px]">Pick two tickets.<br /><span className="text-white/60">Lock one combo.</span></h1>
          <p className="mt-3 max-w-[520px] text-[15.5px] leading-[1.5] text-white/80">A combo pays only if both legs hit. Each leg settles by its own locked rule. If either leg has no result, everyone in the combo gets their stake back.</p>
        </section>

        {error ? <ErrorBox message={error.message} onRetry={reload} /> : null}
        {!data ? <div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-72 rounded-[22px]" /><Skeleton className="h-72 rounded-[22px]" /></div> : (
          <div className="grid gap-4 sm:grid-cols-2">
            <LegCard n={1} legs={legs} value={a} other={b} onChange={(l) => { setA(l); setState('pending'); }} />
            <LegCard n={2} legs={legs} value={b} other={a} onChange={(l) => { setB(l); setState('pending'); }} />
          </div>
        )}

        <motion.section layout aria-label="Combo rules for your approval" className="mk-card mt-5 overflow-hidden rounded-[22px]">
          <div className="flex items-center gap-2 px-4 pb-2 pt-3.5">
            <p className="text-[16px] font-semibold text-ink">Combo rules</p>
            {state === 'locked' ? <span className="mk-chip-ok ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium"><Lock className="size-3.5" glow={false} />Locked on Solana</span>
              : <span className="mk-chip-ok ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium"><ShieldCheck className="size-3.5" glow={false} />Two locked rules</span>}
          </div>
          <p className="px-4 pb-3 text-[12.5px] text-muted">{state === 'locked' ? 'Nobody can change these rules now.' : 'Nothing is locked until you approve.'}</p>
          <Cell k="Leg 1">{a ? side(a) : <span className="text-muted">Pick leg 1</span>}</Cell>
          <Cell k="Leg 2">{b ? side(b) : <span className="text-muted">Pick leg 2</span>}</Cell>
          <Cell k="Pays when">Both legs hit</Cell>
          <Cell k="If unclear">If either leg has no result by its refund time, everyone gets their stake back.</Cell>
          <Cell k="Staking closes">{closes ? clock(closes) : '—'}</Cell>
          <Cell k="Result after">{result ? clock(result) : '—'}</Cell>
          <Cell k="Stake with"><span className="inline-flex items-center gap-2"><img src="/tokens/usdc.svg" alt="" className="size-5" />USDC <a href={mintExplorer(USDC_MINT)} target="_blank" rel="noreferrer" className="font-mono text-[11.5px] text-muted hover:text-ink">{shortMint(USDC_MINT)}</a></span></Cell>
          <div className="mk-cell p-3">
            {state === 'locked' ? (
              <div className="flex flex-wrap items-center gap-3 px-1">
                <span className="mk-chip-ok grid size-10 place-items-center rounded-full"><Lock className="size-5" glow={false} /></span>
                <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold text-ink">Combo locked. Staking is open.</p></div>
                <button onClick={() => router.push(`/now/${slug}`)} className="mk-send inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold">Open combo<ArrowUpRight className="size-4" glow={false} /></button>
              </div>
            ) : state === 'locking' ? (
              <div className="px-1 py-1" role="status">
                <p className="text-[14.5px] font-semibold text-ink">{LOCK_STEPS[step]}…</p>
                <div className="mt-2.5 flex gap-1.5" aria-hidden>{LOCK_STEPS.map((_, i) => <span key={i} className={clsx('h-1 flex-1 rounded-full transition-colors duration-300', i <= step ? 'bg-accent' : 'bg-well')} />)}</div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-[auto_1fr]">
                <button onClick={() => { setA(null); setB(null); }} disabled={!a && !b} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-well px-4 text-[14.5px] font-medium text-ink-2 disabled:opacity-40"><X className="size-4" glow={false} />Clear</button>
                <button onClick={approve} disabled={!a || !b} className="mk-send inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[14.5px] font-semibold disabled:opacity-40"><Lock className="size-4" glow={false} />Approve and lock</button>
              </div>
            )}
          </div>
        </motion.section>
        <p className="mt-3 px-1 text-[12.5px] leading-relaxed text-muted">Up to 3 combos a day. Ticket adds a $1 house seed to each side so the pool can open.</p>
      </div>
    </NeedSignIn>
  );
}
