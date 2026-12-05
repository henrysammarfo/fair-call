'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'motion/react';
import { useApi, api } from '@/lib/client/api';
import { useNow, ErrorBox, Skeleton } from '@/components/ui';
import { useSession } from '@/lib/client/session';
import type { Ticket } from '@/lib/client/types';
import { MorphButton, type MorphState } from '@/components/motion';
import { CatChip, RiskNote, clock } from '@/components/ticket/parts';
import { MarkCombo } from '@/components/Logo';
import Link from 'next/link';

type Leg = { t: Ticket; side: 1 | 2 } | null;
function LegPicker({ n, legs, value, other, onChange }: { n: 1 | 2; legs: Ticket[]; value: Leg; other: Leg; onChange: (l: Leg) => void }) {
  return (
    <section className="rounded-[24px] bg-card p-4 hairline sm:p-5">
      <p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-muted">Leg {n}</p>
      <ul className="mt-3 space-y-2">
        {legs.filter((t) => t.id !== other?.t.id).map((t) => {
          const on = value?.t.id === t.id;
          return (
            <li key={t.id} className={clsx('rounded-[18px] transition-colors', on ? 'bg-raised shadow-[var(--shadow-soft)]' : 'bg-well')}>
              <button onClick={() => onChange(on ? null : { t, side: 1 })} aria-pressed={on} className="press flex w-full items-center gap-3 p-3 text-left">
                <CatChip category={t.category} /><span className="min-w-0 flex-1 text-[14.5px] font-medium leading-snug [overflow-wrap:anywhere]">{t.title}</span>
              </button>
              <AnimatePresence initial={false}>{on ? (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="grid grid-cols-2 gap-2 px-3 pb-3">
                    {([1, 2] as const).map((s) => (
                      <button key={s} onClick={() => onChange({ t, side: s })} aria-pressed={value?.side === s}
                        className={clsx('press h-11 rounded-[14px] text-[15px] font-semibold', value?.side === s ? (s === 1 ? 'bg-yes text-black' : 'bg-no text-black') : 'bg-page/60 text-ink-2')}>{s === 1 ? 'Yes' : 'No'}</button>
                    ))}
                  </div>
                </motion.div>) : null}</AnimatePresence>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function NewView() {
  const { data, error, reload } = useApi<{ tickets: Ticket[] }>('/api/tickets', { refreshMs: 30000 });
  const { me } = useSession(); const router = useRouter(); const now = useNow(30000);
  const [a, setA] = useState<Leg>(null); const [b, setB] = useState<Leg>(null);
  const [st, setSt] = useState<MorphState>('idle'); const [err, setErr] = useState('');
  const legs = useMemo(() => (data?.tickets ?? []).filter((t) => t.lane !== 'combo' && t.status === 'open' && +new Date(t.closesAt) - now > 10 * 60_000), [data, now]);
  const closes = a && b ? (+new Date(a.t.closesAt) < +new Date(b.t.closesAt) ? a.t.closesAt : b.t.closesAt) : null;
  const result = a && b ? (+new Date(a.t.resolvesAt) > +new Date(b.t.resolvesAt) ? a.t.resolvesAt : b.t.resolvesAt) : null;
  async function create() {
    if (!a || !b) return; setErr(''); setSt('loading');
    try { const r = await api<{ slug: string }>('/api/combos', { method: 'POST', json: { legA: a.t.id, legB: b.t.id, sideA: a.side, sideB: b.side } }); setSt('done'); router.push(`/now/${r.slug}`); }
    catch (e) { setSt('error'); setErr(e instanceof Error ? e.message : 'Try again.'); }
  }
  return (
    <div className="mx-auto max-w-[1080px] pb-28 lg:pb-0">
      <header className="mb-6 flex items-start gap-4">
        <MarkCombo className="size-14 shrink-0" />
        <div><h1 className="display text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[46px]">Make a combo</h1>
          <p className="mt-2 max-w-[560px] text-[15px] text-muted">Join two open tickets into one. It pays only if both hit. Each leg still settles by its own locked rule, and if either leg is voided, the combo refunds everyone.</p></div>
      </header>
      {error ? <ErrorBox message={error.message} onRetry={reload} /> : null}
      {!data ? <div className="grid grid-cols-1 gap-4 lg:grid-cols-2"><Skeleton className="h-80 rounded-[24px]" /><Skeleton className="h-80 rounded-[24px]" /></div> : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <LegPicker n={1} legs={legs} value={a} other={b} onChange={setA} />
          <LegPicker n={2} legs={legs} value={b} other={a} onChange={setB} />
        </div>
      )}
      <div className="stub stub-mid mt-5 rounded-[26px] bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-muted">Your combo</p>
        <p className="mt-2 text-[17px] font-semibold leading-snug [overflow-wrap:anywhere]">
          {a ? <><span className={a.side === 1 ? 'text-yes' : 'text-no'}>{a.side === 1 ? 'Yes' : 'No'}</span> {a.t.title}</> : <span className="text-muted">Pick leg 1</span>}
          <span className="mx-2 text-muted">+</span>
          {b ? <><span className={b.side === 1 ? 'text-yes' : 'text-no'}>{b.side === 1 ? 'Yes' : 'No'}</span> {b.t.title}</> : <span className="text-muted">Pick leg 2</span>}
        </p>
        <div className="perf my-4" aria-hidden />
        <dl className="grid grid-cols-2 gap-3 text-[13.5px]"><div><dt className="text-muted">Staking closes</dt><dd className="num mt-0.5 font-medium">{closes ? clock(closes) : '—'}</dd></div><div><dt className="text-muted">Result after</dt><dd className="num mt-0.5 font-medium">{result ? clock(result) : '—'}</dd></div></dl>
      </div>
      {err ? <p className="mt-3 rounded-[14px] bg-no-soft p-3 text-[13.5px] text-no" role="alert">{err}</p> : null}
      <div className="mt-4">
        {me ? <MorphButton state={st} onClick={create} disabled={!a || !b} tone="ink" className="h-14 w-full rounded-full text-[16px] lg:max-w-[420px]" labels={{ idle: 'Lock this combo on chain', loading: 'Locking the rule', done: 'Opening your combo', error: 'Try again' }} />
          : <Link href="/login?next=/new" className="press flex h-14 w-full items-center justify-center rounded-full bg-ink text-[16px] font-semibold text-page lg:max-w-[420px]">Sign in to make a combo</Link>}
        <p className="mt-2 text-[12.5px] text-muted">Up to 3 combos a day. Ticket adds a $1 house seed to each side so the pool can open.</p>
      </div>
      <RiskNote className="mt-6" />
    </div>
  );
}
