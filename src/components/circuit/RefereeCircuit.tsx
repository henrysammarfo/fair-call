'use client';
// The signature moment: source pages → three referees → quote check → verdict → receipt in our Solana program.
// Wires are GlowWire (docs/design/recipes/connector.tsx). Horizontal when there is room, vertical on narrow screens.
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import clsx from 'clsx';
import { Check, X, RotateCcw, ArrowUpRight } from '@/components/icons';
import { GlowWire } from './GlowWire';
import { RollingNumber, springSnappy } from '@/components/motion';

export type CircuitData = {
  sources: { title: string; hash?: string }[];
  referees: { name: string; meta?: string; vote: 'yes' | 'no' | 'unclear'; quote?: string; found: boolean; page?: number }[];
  outcome: 'yes' | 'no' | 'refund';
  agree: number;
  receipt?: { sig: string; href?: string | null } | null;
};

const TONE = { yes: 'var(--c-yes)', no: 'var(--c-no)', refund: 'var(--c-warn)', working: '#a78bfa' } as const;
const WORD = { yes: 'YES', no: 'NO', refund: 'REFUND' } as const;
const STEPS = [0, 450, 1350, 2900, 4100];
const LOOP = 9000;

/** stage: 0 nothing, 1 sources, 2 wires to referees, 3 quotes checked, 4 verdict, 5 receipt */
export function RefereeCircuit({ data, mode = 'once', stage: forced, className, label = 'How this market was decided' }: {
  data: CircuitData; mode?: 'loop' | 'once' | 'static' | 'live'; stage?: number; className?: string; label?: string;
}) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { once: mode !== 'loop', amount: 0.35 });
  const [stage, setStage] = useState(mode === 'static' ? 5 : 0);
  const [run, setRun] = useState(0);
  const [w, setW] = useState(0);
  const vertical = w > 0 && w < 900;
  const compact = w > 0 && w < 520;

  useEffect(() => {
    if (mode === 'live') return;
    if (mode === 'static' || reduce) { setStage(5); return; }
    if (!inView) return;
    setStage(0);
    const ts = STEPS.map((t, i) => setTimeout(() => setStage(i + 1), t));
    if (mode === 'loop') ts.push(setTimeout(() => setRun((r) => r + 1), LOOP));
    return () => ts.forEach(clearTimeout);
  }, [mode, reduce, inView, run]);
  const s = mode === 'live' ? (forced ?? 0) : stage;

  // Port positions for the wires, measured from the real nodes.
  const nodes = useRef<Record<string, HTMLElement | null>>({});
  const [ports, setPorts] = useState<Record<string, { l: { x: number; y: number }; r: { x: number; y: number }; t: { x: number; y: number }; b: { x: number; y: number } }>>({});
  const measure = useCallback(() => {
    const c = box.current; if (!c) return;
    const cr = c.getBoundingClientRect(); setW(cr.width);
    const out: typeof ports = {};
    for (const [k, el] of Object.entries(nodes.current)) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const x0 = r.left - cr.left, y0 = r.top - cr.top;
      out[k] = { l: { x: x0, y: y0 + r.height / 2 }, r: { x: x0 + r.width, y: y0 + r.height / 2 }, t: { x: x0 + r.width / 2, y: y0 }, b: { x: x0 + r.width / 2, y: y0 + r.height } };
    }
    setPorts(out);
  }, []);
  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) { ro.observe(box.current); for (const el of Object.values(nodes.current)) if (el) ro.observe(el); }
    return () => ro.disconnect();
  }, [measure, vertical, compact]);
  const reg = (k: string) => (el: HTMLElement | null) => { nodes.current[k] = el; };

  const outTone = TONE[data.outcome];
  const wire = (a: string, b: string, active: boolean, color: string, delay = 0, dim = false) => {
    const pa = ports[a], pb = ports[b];
    if (!pa || !pb) return null;
    return <GlowWire key={a + b} from={vertical ? pa.b : pa.r} to={vertical ? pb.t : pb.l} vertical={vertical} active={active} dim={dim} color={color} hot={color} delay={delay} />;
  };

  const sourceNode = (
    <Node ref={reg('src')} dot={s >= 1 ? 'var(--c-accent)' : undefined} name="Source pages" meta={`firecrawl · ${data.sources.length} page${data.sources.length === 1 ? '' : 's'}`} active={s >= 1 && s < 3} glow="#a78bfa">
      <ol className="mt-2 space-y-1.5">
        {data.sources.slice(0, 3).map((p, i) => (
          <motion.li key={i} initial={false} animate={{ opacity: s >= 1 ? 1 : 0.35 }} transition={{ duration: 0.3, delay: i * 0.08 }} className="flex min-w-0 items-center gap-2 text-[12.5px]">
            <span className="num grid size-5 shrink-0 place-items-center rounded-md bg-well font-mono text-[10.5px] text-muted">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate text-ink-2">{p.title}</span>
            {p.hash && !compact ? <span className="shrink-0 font-mono text-[10.5px] text-faint">{p.hash.slice(0, 6)}</span> : null}
          </motion.li>
        ))}
      </ol>
    </Node>
  );

  const refs = data.referees.slice(0, 3).map((r, i) => {
    const k = `ref${i}`;
    const voteTone = r.vote === 'yes' ? 'text-yes bg-yes-soft' : r.vote === 'no' ? 'text-no bg-no-soft' : 'text-warn bg-warn-soft';
    const letter = r.name.replace(/^Referee\s*/i, '') || String.fromCharCode(65 + i);
    return (
      <Node key={k} ref={reg(k)} dot={s >= 3 ? (r.found ? 'var(--c-yes)' : 'var(--c-no)') : s >= 2 ? '#a78bfa' : undefined}
        name={compact ? `Ref ${letter}` : `Referee ${letter}`} meta={compact ? undefined : r.meta} active={s === 2 || s === 3} glow="#a78bfa" dense={compact}>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <motion.span initial={false} animate={{ opacity: s >= 3 ? 1 : 0.25 }} className={clsx('rounded-full px-2 py-0.5 text-[11px] font-semibold', s >= 3 ? voteTone : 'bg-well text-faint')}>
            {r.vote === 'yes' ? 'Yes' : r.vote === 'no' ? 'No' : 'Unsure'}
          </motion.span>
          <AnimatePresence>
            {s >= 3 && (
              <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...springSnappy, delay: 0.5 + i * 0.12 }}
                className={clsx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-[.04em]', r.found ? 'bg-yes-soft text-yes' : 'bg-no-soft text-no')}>
                {r.found ? <Check className="size-3" aria-hidden /> : <X className="size-3" aria-hidden />}
                {compact ? (r.found ? `p${r.page ?? 1}` : 'no') : r.found ? `Found on page ${r.page ?? 1}` : 'Quote not on page'}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        {!compact && r.quote ? (
          <div className="relative mt-2 min-h-[2.6em]">
            {s >= 3 ? <p key={`q${run}`} className={clsx('line-clamp-2 border-l-2 pl-2 text-[12.5px] leading-snug text-ink-2', !reduce && mode !== 'static' && 'scan')} style={{ borderColor: r.found ? 'var(--c-yes)' : 'var(--c-no)', animationDelay: `${i * 120}ms` }}>“{r.quote}”</p>
              : <div className="space-y-1.5 pt-1" aria-hidden><div className="h-2 w-full rounded bg-well" /><div className="h-2 w-2/3 rounded bg-well" /></div>}
          </div>
        ) : null}
      </Node>
    );
  });

  const verdictNode = (
    <Node ref={reg('ver')} dot={s >= 4 ? outTone : undefined} name="Verdict" meta={s >= 4 ? `${data.agree}/3 agree` : 'waiting'} active={s >= 4} glow={outTone} center>
      <div className="mt-1 flex items-baseline gap-2">
        <AnimatePresence mode="wait">
          {s >= 4 ? (
            <motion.span key={`w${run}`} initial={{ opacity: 0, filter: 'blur(8px)', y: 6 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
              className="display text-[30px] font-semibold tracking-[-0.03em]" style={{ color: outTone }}>{WORD[data.outcome]}</motion.span>
          ) : <motion.span key="dash" className="display text-[30px] font-semibold text-faint">…</motion.span>}
        </AnimatePresence>
        <span className="font-mono text-[13px] text-muted"><RollingNumber value={s >= 4 ? data.agree : 0} />/3</span>
      </div>
    </Node>
  );

  const sig = data.receipt?.sig ?? '';
  const receiptNode = (
    <Node ref={reg('rcp')} dot={s >= 5 ? outTone : undefined} name="Solana receipt" meta="our program" active={false} center>
      <div className="mt-1.5 flex min-w-0 items-center gap-1.5">
        <TypeOut text={sig ? `${sig.slice(0, 4)}…${sig.slice(-4)}` : 'pending'} play={s >= 5} instant={!!reduce || mode === 'static'} className="font-mono text-[14px] text-ink" />
        {s >= 5 && data.receipt?.href ? (
          <motion.a initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...springSnappy, delay: 0.5 }}
            href={data.receipt.href} target="_blank" rel="noreferrer noopener" aria-label="Open the receipt on Solana explorer"
            className="press -my-2 grid size-9 shrink-0 place-items-center rounded-full text-muted hover:text-ink"><ArrowUpRight className="size-4" /></motion.a>
        ) : null}
      </div>
    </Node>
  );

  const svg = (
    <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {[0, 1, 2].filter((i) => i < data.referees.length).map((i) => wire('src', `ref${i}`, s >= 2, '#a78bfa', i * 0.15))}
      {[0, 1, 2].filter((i) => i < data.referees.length).map((i) => wire(`ref${i}`, 'ver', s >= 4, data.referees[i].found ? outTone : 'var(--c-no)', i * 0.1, !data.referees[i].found))}
      {wire('ver', 'rcp', s >= 5, outTone)}
    </svg>
  );

  return (
    <figure className={clsx('relative', className)} aria-label={label}>
      <figcaption className="sr-only">{`${label}: ${data.sources.length} source pages read, ${data.referees.filter((r) => r.found).length} of 3 referee quotes found on the page, verdict ${WORD[data.outcome]} with ${data.agree} of 3 agreeing${sig ? ', saved in our Solana program' : ''}.`}</figcaption>
      <div ref={box} className={clsx('relative', vertical ? 'flex flex-col gap-7' : 'grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,.8fr)_minmax(0,.85fr)] items-center gap-10')}>
        {svg}
        <div className={clsx('relative', vertical && 'mx-auto w-full max-w-[420px]')}>{sourceNode}</div>
        <div className={clsx('relative', vertical ? 'grid grid-cols-3 gap-2' : 'flex flex-col gap-3')}>{refs}</div>
        <div className={clsx('relative', vertical && 'mx-auto w-full max-w-[260px]')}>{verdictNode}</div>
        <div className={clsx('relative', vertical && 'mx-auto w-full max-w-[260px]')}>{receiptNode}</div>
      </div>
      {mode === 'loop' || mode === 'once' ? (
        <div className="mt-2 flex justify-end"><button onClick={() => { setStage(0); setRun((r) => r + 1); }} className="press inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] uppercase tracking-[.08em] text-muted hover:text-ink" aria-label="Replay how it was decided">
          <RotateCcw className="size-3.5" aria-hidden />Replay
        </button></div>
      ) : null}
    </figure>
  );
}

function Node({ ref, dot, name, meta, active, glow, center, dense, children }: {
  ref?: (el: HTMLElement | null) => void; dot?: string; name: string; meta?: string; active?: boolean; glow?: string; center?: boolean; dense?: boolean; children: ReactNode;
}) {
  return (
    <div ref={ref} className={clsx('relative min-w-0 rounded-[14px] bg-card shadow-[var(--shadow-soft)] transition-shadow duration-300', dense ? 'p-2.5' : 'p-3.5', active && 'node-active', center && 'text-left')}
      style={{ '--glow': glow } as CSSProperties}>
      <div className="flex min-w-0 items-center gap-2">
        <span className="size-2 shrink-0 rounded-full transition-colors duration-300" style={{ background: dot ?? 'var(--c-line-2)', boxShadow: dot ? `0 0 10px ${dot}` : undefined }} />
        <span className={clsx('truncate font-semibold', dense ? 'text-[12px]' : 'text-[13px]')}>{name}</span>
        {meta ? <span className="ml-auto shrink-0 font-mono text-[10.5px] uppercase tracking-[.06em] text-faint">{meta}</span> : null}
      </div>
      {children}
    </div>
  );
}

function TypeOut({ text, play, instant, className }: { text: string; play: boolean; instant: boolean; className?: string }) {
  const [n, setN] = useState(instant && play ? text.length : 0);
  useEffect(() => {
    if (!play) { setN(0); return; }
    if (instant) { setN(text.length); return; }
    let i = 0; const t = setInterval(() => { i++; setN(i); if (i >= text.length) clearInterval(t); }, 45);
    return () => clearInterval(t);
  }, [play, instant, text]);
  return <span className={clsx('min-w-0 truncate', className)} aria-label={text}>{play ? text.slice(0, n) : <span className="text-faint">{text.replace(/./g, '·').slice(0, 9)}</span>}</span>;
}

/** Skeleton shaped like the circuit, for while the real data loads. */
export function RefereeCircuitSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx('grid gap-4 sm:grid-cols-[1fr_1.25fr_.8fr_.85fr] sm:items-center', className)} aria-hidden>
      <div className="skeleton h-28" />
      <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-col sm:gap-3"><div className="skeleton h-20" /><div className="skeleton h-20" /><div className="skeleton h-20" /></div>
      <div className="skeleton h-20" /><div className="skeleton h-16" />
    </div>
  );
}
