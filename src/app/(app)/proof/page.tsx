'use client';
import Link from 'next/link';
import { useState } from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ChevronDown, Gavel, Lock } from 'lucide-react';
import { PageTitle } from '@/components/AppShell';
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
  const tone = r.outcome === 'yes' ? 'text-yes' : r.outcome === 'no' ? 'text-no' : 'text-warn';
  const href = r.links.resolve ?? r.links.memo;
  return (
    <li className="rounded-[20px] bg-card shadow-[var(--shadow-soft)]">
      <div className="grid gap-3 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.6fr)_90px_minmax(0,1fr)_minmax(0,.8fr)_170px] lg:items-center lg:gap-5">
        <div className="min-w-0">
          <p className="eyebrow">{r.category}{r.is_example ? ' · Example' : ''}</p>
          <Link href={`/markets/${r.slug}`} className="break-anywhere mt-1.5 line-clamp-2 block text-[15.5px] font-semibold leading-snug hover:text-ink-2">{r.question}</Link>
        </div>
        <p className={clsx('display text-[20px] font-semibold tracking-[-0.02em]', tone)}><span className="eyebrow mr-2 lg:hidden">Outcome</span>{word}</p>
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="eyebrow mr-1 lg:hidden">Program tx</span>
          {r.sig ? <>
            <span className="truncate font-mono text-[13px] text-ink-2" title={r.sig}>{mid(r.sig)}</span>
            <Copy text={r.sig} />
            {href ? <a href={href} target="_blank" rel="noreferrer noopener" aria-label="Open on Solana explorer" className="press grid size-8 shrink-0 place-items-center rounded-full text-muted hover:text-ink"><ArrowUpRight className="size-4" /></a> : null}
          </> : <span className="font-mono text-[13px] text-faint">none</span>}
        </div>
        <div className="flex min-w-0 items-center gap-1.5 font-mono text-[12px] text-muted">
          <Lock className="size-3.5 shrink-0" aria-hidden />
          {r.links.lock ? <a href={r.links.lock} target="_blank" rel="noreferrer noopener" className="truncate hover:text-ink" title={`Rules fingerprint ${r.rule_hash}`}>{mid(r.rule_hash, 5)}</a> : <span className="truncate">{mid(r.rule_hash, 5)}</span>}
        </div>
        <div className="flex items-center justify-between gap-2 lg:justify-end">
          <span className="font-mono text-[12px] text-muted">{r.finished_at ? dateTime(r.finished_at) : ''}</span>
          {steps.length ? (
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Hide timing' : 'Show timing'} className="press grid size-9 shrink-0 place-items-center rounded-full bg-raised text-muted hover:text-ink">
              <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ type: 'spring', visualDuration: 0.3, bounce: 0.2 }}><ChevronDown className="size-4" /></motion.span>
            </button>
          ) : null}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && steps.length ? (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }} className="overflow-hidden">
            <div className="mx-4 mb-4 rounded-[14px] bg-well p-4 sm:mx-5 sm:mb-5">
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

export default function Proof() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Data>(`/api/proof?page=${page}`);
  return (
    <div>
      <PageTitle title="Proof" sub="Every verdict, with its receipt in our Solana program. Check the referees yourself." />
      <section className="mb-6 rounded-[24px] bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6"><HeroCircuit /></section>
      <div className="mb-6 grid grid-cols-3 gap-3">
        {[{ k: 'locks', l: 'Rules locked' }, { k: 'verdicts', l: 'Verdicts' }, { k: 'markets', l: 'Markets' }].map(({ k, l }, i) => (
          <div key={k} className={clsx('min-w-0 rounded-[20px] p-4 sm:p-5', i === 0 ? 'bg-raised shadow-[var(--shadow-lift)]' : 'bg-card shadow-[var(--shadow-soft)]')}>
            <p className="eyebrow">{l}</p>
            {data ? <p className="num mt-3 text-[32px] font-semibold leading-none tracking-[-0.04em] sm:text-[40px]">{data.stats[k as keyof Data['stats']]}</p> : <div className="skeleton mt-3 h-9 w-12" />}
          </div>
        ))}
      </div>
      <div className="mb-3 hidden grid-cols-[minmax(0,1.6fr)_90px_minmax(0,1fr)_minmax(0,.8fr)_170px] gap-5 px-5 lg:grid" aria-hidden>
        {['Market', 'Outcome', 'Program tx', 'Rules fingerprint', 'Time'].map((h) => <span key={h} className="eyebrow">{h}</span>)}
      </div>
      {error && !data ? <ErrorBox message={error.message} onRetry={reload} /> : loading && !data ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <RowSkeleton key={i} />)}</div>
      ) : !data?.rows.length ? (
        <Empty icon={<Gavel className="size-7" />} title="No verdicts yet" text="When a question closes and the referees decide, its receipts appear here." action={<Button variant="ghost" onClick={reload}>Check again</Button>} />
      ) : (
        <>
          <ol className="space-y-3">{data.rows.map((r) => <Receipt key={r.slug} r={r} />)}</ol>
          <div className="mt-6 flex justify-center gap-2">
            {page > 1 ? <Button variant="ghost" onClick={() => setPage(page - 1)}>Newer</Button> : null}
            {data.more ? <Button variant="ghost" onClick={() => setPage(page + 1)}>Older</Button> : null}
          </div>
        </>
      )}
    </div>
  );
}
