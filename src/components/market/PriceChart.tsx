'use client';
import { useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { dateTime } from '@/lib/client/api';

type P = { t: number; p: number };
const W = 720, H = 260, PADR = 60, PADY = 14;

function buildCandles(pts: P[], n: number) {
  if (pts.length < 2) return [];
  const t0 = pts[0].t, t1 = Math.max(pts[pts.length - 1].t, t0 + 1);
  const step = (t1 - t0) / n;
  const out: { o: number; h: number; l: number; c: number; t: number }[] = [];
  let prev = pts[0].p, j = 0;
  for (let i = 0; i < n; i++) {
    const end = t0 + step * (i + 1);
    const o = prev; let h = o, l = o, c = o;
    while (j < pts.length && pts[j].t <= end) { c = pts[j].p; h = Math.max(h, c); l = Math.min(l, c); j++; }
    out.push({ o, h, l, c, t: end }); prev = c;
  }
  return out;
}

/** Price of Yes over time. Line or candles, with a crosshair that follows your finger or mouse. */
export function PriceChart({ history, createdAt, current }: { history: { t: string; p: number }[]; createdAt: string; current: number }) {
  const [mode, setMode] = useState<'line' | 'candles'>('line');
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const pts: P[] = useMemo(() => {
    const a = [{ t: new Date(createdAt).getTime(), p: 5000 }, ...history.map((h) => ({ t: new Date(h.t).getTime(), p: h.p }))];
    a.push({ t: Date.now(), p: current });
    return a;
  }, [history, createdAt, current]);
  const lo = Math.max(0, Math.min(...pts.map((x) => x.p)) - 800), hi = Math.min(10000, Math.max(...pts.map((x) => x.p)) + 800);
  // Even spacing per bet reads better than clock time when bets bunch up. Hover still shows the real time.

  const y = (p: number) => PADY + (1 - (p - lo) / Math.max(1, hi - lo)) * (H - PADY * 2);
  // step line: price holds until the next bet
  const xi = (i: number) => (i / Math.max(1, pts.length - 1)) * (W - PADR);
  const d = pts.map((q, i) => (i ? `H${xi(i).toFixed(1)}V${y(q.p).toFixed(1)}` : `M${xi(i).toFixed(1)},${y(q.p).toFixed(1)}`)).join('');
  const candles = buildCandles(pts.map((q, i) => ({ t: i, p: q.p })), Math.min(28, Math.max(8, pts.length)));
  const cw = (W - PADR) / Math.max(1, candles.length);
  const grid = [0.25, 0.5, 0.75].map((f) => lo + (hi - lo) * f);
  const lead = current >= 5000 ? 'var(--c-yes)' : 'var(--c-no)';
  const hi_ = hover !== null ? Math.max(0, Math.min(pts.length - 1, hover)) : null;
  const hp = hi_ !== null ? pts[hi_] : null;

  function move(e: React.PointerEvent) {
    const r = ref.current!.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width * (W - PADR) / W)));
    setHover(Math.round(fx * (pts.length - 1)));
  }
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="num font-mono text-[12px] text-muted">{hp ? <span className="rounded-full bg-well px-2 py-1">{dateTime(new Date(hp.t).toISOString())} · <span className="font-semibold text-ink">{Math.round(hp.p / 100)}% Yes</span></span> : 'Chance of Yes, bet by bet'}</p>
        <div role="tablist" aria-label="Chart style" className="flex rounded-full bg-well p-0.5 hairline">
          {(['line', 'candles'] as const).map((k) => (
            <button key={k} role="tab" aria-selected={mode === k} onClick={() => setMode(k)} className={clsx('press h-8 rounded-full px-3 text-[12.5px] font-semibold', mode === k ? 'bg-raised text-ink shadow-[var(--shadow-soft)]' : 'text-muted')}>{k === 'line' ? 'Line' : 'Candles'}</button>
          ))}
        </div>
      </div>
      <div className="relative">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="h-[200px] w-full touch-none sm:h-[260px]" preserveAspectRatio="none" onPointerMove={move} onPointerLeave={() => setHover(null)} role="img" aria-label="Chart of the chance of Yes over time">
        <defs><linearGradient id="pc-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={lead} stopOpacity=".12" /><stop offset="100%" stopColor={lead} stopOpacity="0" /></linearGradient></defs>
        <line x1="0" x2={W - PADR} y1={y(5000)} y2={y(5000)} stroke="var(--c-line-2)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
        {mode === 'line' ? (
          <>
            <path d={`${d}V${H}H0Z`} fill="url(#pc-fill)" />
            <motion.path d={d} fill="none" stroke={lead} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1] }} />
          </>
        ) : candles.map((c, i) => {
          const up = c.c >= c.o; const col = up ? 'var(--c-yes)' : 'var(--c-no)';
          const cx = i * cw + cw / 2;
          return (
            <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.012 }}>
              <line x1={cx} x2={cx} y1={y(c.h)} y2={y(c.l)} stroke={col} vectorEffect="non-scaling-stroke" />
              <rect x={cx - cw * 0.3} width={cw * 0.6} y={Math.min(y(c.o), y(c.c))} height={Math.max(1.5, Math.abs(y(c.o) - y(c.c)))} rx="1.5" fill={col} opacity={up ? 0.9 : 0.85} />
            </motion.g>
          );
        })}
        {hp ? (
          <g pointerEvents="none">
            <line x1={xi(hi_!)} x2={xi(hi_!)} y1="0" y2={H} stroke="var(--c-line-2)" vectorEffect="non-scaling-stroke" />
          </g>
        ) : null}
      </svg>
      {grid.map((g) => <span key={g} className="num pointer-events-none absolute right-0 -translate-y-1/2 font-mono text-[11px] text-muted" style={{ top: `${(y(g) / H) * 100}%` }}>{Math.round(g / 100)}%</span>)}
      {mode === 'line' ? <span className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2" style={{ left: `${((W - PADR) / W) * 100}%`, top: `${(y(current) / H) * 100}%` }}><span className="live-dot" style={{ background: lead }} /></span> : null}
      {hp ? <span className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-card" style={{ borderColor: lead, left: `${(xi(hi_!) / W) * 100}%`, top: `${(y(hp.p) / H) * 100}%` }} /> : null}
      </div>
    </div>
  );
}
