'use client';
import Link from 'next/link';
import { useState } from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ChevronDown, Gavel, Lock, Search, ScrollText, Scale, ShieldCheck } from '@/components/icons';
import { LogoMark } from '@/components/Logo';
import { SITE } from '@/components/site/brands';
import { Button, Empty, ErrorBox } from '@/components/ui';
import { MorphButton, type MorphState } from '@/components/motion';
import { HeroCircuit } from '@/components/circuit/HeroCircuit';
import { TraceWaterfall, traceRows } from '@/components/TraceWaterfall';
import { dateTime, useApi } from '@/lib/client/api';
import type { TraceStep } from '@/lib/client/types';

type Row = { slug: string; question: string; category: string; outcome: string | null; status: string; summary: string | null; finished_at: string | null; rule_hash: string; is_example: boolean; sig: string | null; trace: TraceStep[] | null; links: { lock: string | null; memo: string | null; resolve: string | null } };
type Data = { rows: Row[]; more: boolean; page: number; stats: { markets: string; verdicts: string; locks: string } };

const mid = (s: string, n = 6) => (s.length > n * 2 + 1 ? `${s.slice(0, n)}…${s.slice(-n)}` : s);

function Copy({ text }: { text: string }) {
  const [st, setSt] = useState<MorphState>('idle');
  return (
    <MorphButton state={st} tone="ink" className="h-8 rounded-full px-3 text-[12px] !bg-raised !text-ink-2" labels={{ idle: 'Copy', loading: 'Copy', done: '✓ Copied' }}
      onClick={async () => { try { await navigator.clipboard.writeText(text); setSt('done'); setTimeout(() => setSt('idle'), 1500); } catch { /* clipboard blocked */ } }} />
  );
}

function Receipt({ r }: { r: Row }) {
  const [open, setOpen] = useState(false);
  const steps = traceRows(r.trace);
  const word = r.outcome === 'yes' ? 'YES' : r.outcome === 'no' ? 'NO' : 'REFUND';
  const tone = r.outcome === 'yes' ? 'text-[#1a7f37]' : r.outcome === 'no' ? 'text-[#cf222e]' : 'text-[#9a6700]';
  const href = r.links.resolve ?? r.links.memo;
  return (
    <li className="border-t border-[var(--gh-line)] first:border-t-0">
      <div className="grid grid-cols-[20px_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1.5 px-4 py-3 lg:items-center lg:py-2.5 hover:bg-[var(--gh-bg)] lg:grid-cols-[20px_minmax(0,1.5fr)_minmax(0,1.2fr)_minmax(0,.9fr)_150px]">
        <svg viewBox="0 0 16 16" className="mt-0.5 size-4 text-[#54aeff] lg:mt-0" aria-hidden><path fill="currentColor" d="M1.75 1A1.75 1.75 0 0 0 0 2.75v10.5C0 14.216.784 15 1.75 15h12.5A1.75 1.75 0 0 0 16 13.25v-8.5A1.75 1.75 0 0 0 14.25 3H7.5a.25.25 0 0 1-.2-.1l-.9-1.2C6.07 1.26 5.55 1 5 1H1.75Z" /></svg>
        <Link href={`/markets/${r.slug}`} className="line-clamp-2 min-w-0 text-[14.5px] font-medium leading-snug text-[#1f2328] hover:text-[#0969da] hover:underline lg:truncate lg:font-normal" title={r.question}>{r.question}</Link>
        <p className="col-start-2 row-start-2 line-clamp-2 min-w-0 text-[13.5px] leading-snug text-[#59636e] lg:truncate lg:col-start-auto lg:row-start-auto"><b className={clsx('mr-1.5 font-semibold', tone)}>{word}</b>{r.summary ?? (r.is_example ? 'Example market' : r.category)}</p>
        <div className="col-start-2 row-start-3 flex min-w-0 items-center gap-1.5 lg:col-start-auto lg:row-start-auto">
          {r.sig ? <><span className="truncate font-mono text-[12px] text-[#59636e]" title={r.sig}>{mid(r.sig)}</span><Copy text={r.sig} />{href ? <a href={href} target="_blank" rel="noreferrer noopener" aria-label="Open on Solana explorer" className="grid size-7 shrink-0 place-items-center rounded-md text-[#59636e] hover:bg-black/5 hover:text-[#0969da]"><ArrowUpRight className="size-4" glow={false} /></a> : null}</> : <span className="font-mono text-[12px] text-[#8c959f]">no tx</span>}
          {r.links.lock ? <a href={r.links.lock} target="_blank" rel="noreferrer noopener" className="hidden items-center gap-1 font-mono text-[11.5px] text-[#59636e] hover:text-[#0969da] xl:inline-flex" title={`Rules fingerprint ${r.rule_hash}`}><Lock className="size-3" glow={false} />{mid(r.rule_hash, 4)}</a> : null}
        </div>
        <div className="col-start-3 row-span-3 row-start-1 -mt-1 flex items-center justify-end gap-1 lg:mt-0 lg:col-start-auto lg:row-span-1 lg:row-start-auto">
          <span className="hidden text-[13px] text-[#59636e] sm:inline">{r.finished_at ? new Date(r.finished_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}</span>
          {steps.length ? (
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Hide timing' : 'Show timing'} className="grid size-8 shrink-0 place-items-center rounded-md text-[#59636e] hover:bg-black/5">
              <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ type: 'spring', visualDuration: 0.3, bounce: 0.2 }}><ChevronDown className="size-4" /></motion.span>
            </button>
          ) : null}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && steps.length ? (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }} className="overflow-hidden">
            <div className="mx-4 mb-4 rounded-md border border-[var(--gh-line)] bg-[var(--gh-bg)] p-4">
              <p className="eyebrow mb-3">What ran, and how long it took</p>
              <TraceWaterfall steps={steps} />
              {r.summary ? <p className="mt-3 text-[13.5px] text-muted">{r.summary}</p> : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

function RowSkeleton() {
  return <div className="rounded-[20px] bg-card p-5 shadow-[var(--shadow-soft)]" aria-hidden><div className="skeleton h-3 w-20" /><div className="skeleton mt-2 h-4 w-3/4" /><div className="skeleton mt-3 h-4 w-40" /></div>;
}

/* GitHub repository page (woodxbt's anidoodle capture): breadcrumb + Public badge, tab bar with counters,
   branch/search toolbar, latest-commit bar, file-list table, README card, and an About sidebar with topic chips. */
export default function Proof() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Data>(`/api/proof?page=${page}`);
  const [q, setQ] = useState('');
  const rows = (data?.rows ?? []).filter((r) => !q || r.question.toLowerCase().includes(q.toLowerCase()));
  const last = data?.rows[0];
  return (
    <div className="-mt-2 text-[#1f2328]">
      <div className="-mx-4 border-b border-[var(--gh-line)] px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 py-3">
          <Gavel className="size-4 text-[#59636e]" glow={false} />
          <span className="text-[16px] text-[#0969da]">Fair Call</span><span className="text-[#59636e]">/</span><h1 className="text-[16px] font-semibold text-[#0969da]">proof</h1>
          <span className="rounded-full border border-[var(--gh-line)] px-2 text-[12px] font-medium text-[#59636e]">Public</span>
          <div className="ml-auto flex gap-2">
            <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--gh-line)] bg-[var(--gh-bg)] px-3 text-[12.5px] font-medium hover:bg-[#eff2f5]"><ArrowUpRight className="size-3.5" glow={false} />Explorer</a>
            <a href={SITE.github} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--gh-line)] bg-[var(--gh-bg)] px-3 text-[12.5px] font-medium hover:bg-[#eff2f5]">Code<span className="rounded-full bg-[#818b981f] px-1.5 text-[11px]">open</span></a>
          </div>
        </div>
        <nav className="-mb-px flex gap-1 overflow-x-auto text-[14px]" aria-label="Proof sections">
          {[['Verdicts', data?.stats.verdicts, true], ['Rule locks', data?.stats.locks, false], ['Markets', data?.stats.markets, false]].map(([l, n, on]) => (
            <span key={l as string} className={clsx('inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-2', on ? 'border-[#fd8c73] font-semibold' : 'border-transparent text-[#59636e]')}>{l as string}<span className="rounded-full bg-[#818b981f] px-1.5 text-[12px]">{(n as string) ?? '·'}</span></span>
          ))}
        </nav>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_296px]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--gh-line)] bg-[var(--gh-bg)] px-3 text-[13px] font-medium">devnet<ChevronDown className="size-3.5" /></span>
            <span className="text-[13px] text-[#59636e]"><b className="text-[#1f2328]">{data?.stats.verdicts ?? '·'}</b> verdicts · <b className="text-[#1f2328]">{data?.stats.locks ?? '·'}</b> locks</span>
            <label className="ml-auto flex h-8 w-full items-center gap-2 rounded-md border border-[var(--gh-line)] px-2.5 sm:w-56"><Search className="size-3.5 text-[#59636e]" glow={false} /><span className="sr-only">Find a verdict</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Go to verdict" className="w-full bg-transparent text-[13px] outline-none placeholder:text-[#8c959f]" /></label>
          </div>
          <div className="overflow-hidden rounded-md border border-[var(--gh-line)]">
            <div className="flex items-center gap-2 border-b border-[var(--gh-line)] bg-[var(--gh-bg)] px-4 py-2.5 text-[13px]">
              <LogoMark className="size-5" />
              <b className="shrink-0">referee</b>
              <span className="min-w-0 flex-1 truncate text-[#59636e]">{last ? `settled “${last.question}”` : 'waiting for the first verdict'}</span>
              <span className="ml-auto shrink-0 font-mono text-[12px] text-[#59636e]">{last?.sig ? last.sig.slice(0, 7) : ''}</span>
            </div>
            {error && !data ? <div className="p-4"><ErrorBox message={error.message} onRetry={reload} /></div> : loading && !data ? (
              <div className="divide-y divide-[var(--gh-line)]">{[0, 1, 2, 3].map((i) => <div key={i} className="flex gap-3 px-4 py-3" aria-hidden><div className="skeleton size-4" /><div className="skeleton h-4 flex-1" /></div>)}</div>
            ) : !rows.length ? (
              <div className="p-6"><Empty icon={<Gavel className="size-7" />} title={q ? 'No verdict matches' : 'No verdicts yet'} text="When a question closes and the referees decide, its receipts appear here." action={<Button variant="ghost" onClick={reload}>Check again</Button>} /></div>
            ) : <ol>{rows.map((r) => <Receipt key={r.slug} r={r} />)}</ol>}
          </div>
          <div className="mt-3 flex justify-center gap-2">
            {page > 1 ? <Button variant="ghost" size="sm" onClick={() => setPage(page - 1)}>Newer</Button> : null}
            {data?.more ? <Button variant="ghost" size="sm" onClick={() => setPage(page + 1)}>Older</Button> : null}
          </div>
          <div className="mt-6 overflow-hidden rounded-md border border-[var(--gh-line)]">
            <p className="flex items-center gap-2 border-b border-[var(--gh-line)] px-4 py-2.5 text-[13.5px] font-semibold"><ScrollText className="size-4" glow={false} />README · how a verdict is made</p>
            <div className="p-4 sm:p-6"><HeroCircuit /></div>
          </div>
        </div>
        <aside className="min-w-0">
          <h2 className="text-[16px] font-semibold">About</h2>
          <p className="mt-3 text-[15px] leading-[1.5]">Every Fair Call verdict, with its Solana receipt, the locked rules fingerprint, and how long each step took. Check the referees yourself.</p>
          <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-1.5 text-[14px] font-semibold text-[#0969da] hover:underline"><Lock className="size-4" glow={false} />{mid(SITE.program, 6)}</a>
          <div className="mt-4 flex flex-wrap gap-1.5">{['solana', 'devnet', 'fingerprints', 'firecrawl', 'three-referees', 'refund-if-unclear', 'receipts'].map((t) => <span key={t} className="rounded-full bg-[#ddf4ff] px-2.5 py-0.5 text-[12px] font-medium text-[#0969da]">{t}</span>)}</div>
          <ul className="mt-5 space-y-2.5 text-[14px] text-[#59636e]">
            {[[ScrollText, 'Readme'], [Scale, '2 of 3 must agree'], [Lock, `${data?.stats.locks ?? '·'} rule locks`], [ShieldCheck, `${data?.stats.verdicts ?? '·'} verdicts`], [Gavel, `${data?.stats.markets ?? '·'} markets`]].map(([Ic, t]) => { const C = Ic as typeof Lock; return <li key={t as string} className="flex items-center gap-2"><C className="size-4" glow={false} />{t as string}</li>; })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
