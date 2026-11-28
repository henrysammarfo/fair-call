'use client';
// From docs/design/recipes/trace-and-expand.tsx: TraceWaterfall (real timings of a referee run) and ExpandCard (chips ⇄ list).
import { AnimatePresence, motion, type Transition } from 'motion/react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronDown } from '@/components/icons';
import clsx from 'clsx';
import type { TraceStep as Stored } from '@/lib/client/types';

export type TraceStep = { label: string; startMs: number; endMs: number; status: 'ok' | 'fail' | 'running'; meta?: string };
const COLORS = { ok: 'var(--c-yes)', fail: 'var(--c-no)', running: 'var(--c-accent)' } as const;

/** Turns the stored verdict trace into rows. Labels are cleaned so old runs read the same as new ones. */
export function traceRows(trace: Stored[] | null | undefined): TraceStep[] {
  return (trace ?? []).map((t) => {
    const label = t.label.replace(/^Referee Referee /, 'Referee ').replace(/^Quote check Referee /, 'Quote check ');
    const name = t.step === 'read' ? `Firecrawl · ${label.replace(/^Read /, 'read ')}` : t.step === 'solana' ? 'Solana write' : label;
    return { label: name, startMs: t.start, endMs: t.start + Math.max(1, t.ms), status: t.ok ? 'ok' : 'fail', meta: t.note ?? (t.step === 'referee' && !t.ok ? 'no answer' : undefined) };
  });
}

export function TraceWaterfall({ steps, className }: { steps: TraceStep[]; className?: string }) {
  const total = Math.max(1, ...steps.map((s) => s.endMs));
  return (
    <div className={clsx('trace', className)} role="table" aria-label="How long each step took">
      {steps.map((s, i) => {
        const left = (s.startMs / total) * 100; const width = Math.max(1.5, ((s.endMs - s.startMs) / total) * 100);
        const style = { left: `${left}%`, width: `${Math.min(width, 100 - left)}%`, ['--c' as string]: COLORS[s.status], ['--d' as string]: `${i * 70}ms` } as CSSProperties;
        const secs = (s.endMs - s.startMs) / 1000;
        return (
          <div className="trace-row" role="row" key={s.label + i}>
            <span role="cell" className="truncate" style={{ color: 'var(--fg-2)' }}>{s.label}{s.meta ? <em className={clsx('not-italic', s.status === 'fail' ? 'text-no' : 'text-faint')}> · {s.meta}</em> : null}</span>
            <span role="cell" className="trace-track"><span className="trace-bar" style={style} /></span>
            <span role="cell" className="trace-ms">{s.status === 'running' ? '…' : secs < 0.1 ? `${Math.max(1, Math.round(secs * 1000))}ms` : `${secs.toFixed(1)}s`}</span>
          </div>
        );
      })}
      <div className="trace-row" aria-hidden>
        <span />
        <span className="flex justify-between text-[10.5px] text-faint"><span>0s</span><span>{(total / 1000).toFixed(1)}s</span></span>
        <span />
      </div>
    </div>
  );
}

const spring: Transition = { type: 'spring', visualDuration: 0.4, bounce: 0.18 };
export function ExpandCard({ title, chips, children, defaultOpen = false, className }: { title: ReactNode; chips: ReactNode; children: ReactNode; defaultOpen?: boolean; className?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <motion.section layout transition={spring} className={clsx('overflow-hidden rounded-[20px] bg-card p-3.5 shadow-[var(--shadow-soft)]', className)}>
      <motion.button layout="position" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-11 w-full items-center justify-between gap-3 text-left">
        <span className="min-w-0 text-[15px] font-semibold">{title}</span>
        <span className="ml-auto flex items-center gap-2">
          <AnimatePresence initial={false} mode="popLayout">
            {!open && <motion.span key="chips" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.18 }} className="flex items-center gap-1">{chips}</motion.span>}
          </AnimatePresence>
          <motion.span aria-hidden animate={{ rotate: open ? 180 : 0 }} transition={spring} className="text-muted"><ChevronDown className="size-4" /></motion.span>
        </span>
      </motion.button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="body" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}>
            <div className="pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
