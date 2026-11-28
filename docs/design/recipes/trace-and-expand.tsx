'use client';
// design-standard/recipes/trace-and-expand.tsx — two recipes added from the second reference batch.
//  1. TraceWaterfall  (maxinspo → affectui "Trace Waterfall" / "Agent Ledger"): honest timing of an AI pipeline.
//  2. ExpandCard      (wasimships "Grocery list" + "contributions" cards): collapsed avatar chips ⇄ expanded list, one layout animation.
import { AnimatePresence, motion, type Transition } from 'motion/react';
import { useState, type CSSProperties, type ReactNode } from 'react';

export type TraceStep = { label: string; startMs: number; endMs: number; status: 'ok' | 'fail' | 'running'; meta?: string };
const COLORS = { ok: 'var(--yes)', fail: 'var(--no)', running: 'var(--accent)' } as const;

/** Fair Call: Firecrawl read → Referee A/B/C → quote check → Solana write, on a shared time axis. */
export function TraceWaterfall({ steps }: { steps: TraceStep[] }) {
  const total = Math.max(1, ...steps.map((s) => s.endMs));
  return (
    <div className="trace" role="table" aria-label="Pipeline timing">
      {steps.map((s, i) => {
        const left = (s.startMs / total) * 100; const width = Math.max(1.5, ((s.endMs - s.startMs) / total) * 100);
        const style = { left: `${left}%`, width: `${width}%`, ['--c' as string]: COLORS[s.status], ['--d' as string]: `${i * 70}ms` } as CSSProperties;
        return (
          <div className="trace-row" role="row" key={s.label}>
            <span role="cell" style={{ color: 'var(--fg-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.label}{s.meta ? <em style={{ color: 'var(--fg-4)', fontStyle: 'normal' }}> · {s.meta}</em> : null}</span>
            <span role="cell" className="trace-track"><span className="trace-bar" style={style} /></span>
            <span role="cell" className="trace-ms">{s.status === 'running' ? '…' : `${((s.endMs - s.startMs) / 1000).toFixed(1)}s`}</span>
          </div>
        );
      })}
    </div>
  );
}

const spring: Transition = { type: 'spring', visualDuration: 0.4, bounce: 0.18 };
/** Collapsed: a row of chips. Expanded: the full list. The container height and the chips morph together. */
export function ExpandCard({ title, chips, children }: { title: string; chips: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.section layout transition={spring} className="surface" style={{ borderRadius: 'var(--r-lg)', padding: 14, overflow: 'hidden' }}>
      <motion.button layout="position" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        style={{ all: 'unset', cursor: 'pointer', display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <span style={{ font: '600 15px/1.2 var(--font-sans)' }}>{title}</span>
        <AnimatePresence initial={false} mode="popLayout">
          {!open && <motion.span key="chips" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.18 }} style={{ display: 'flex' }}>{chips}</motion.span>}
        </AnimatePresence>
        <motion.span aria-hidden animate={{ rotate: open ? 180 : 0 }} transition={spring}>⌄</motion.span>
      </motion.button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="body" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}>
            <div style={{ paddingTop: 12 }}>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
