'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { dateTime } from '@/lib/client/api';

type P = { t: number; p: number };
type C = { o: number; h: number; l: number; c: number; i0: number; i1: number };

/* Drawn at the real pixel size (no stretching), with fixed gutters so the line, the candles and the end dot
   never sit on top of the axis labels: right gutter for the % scale, bottom gutter for the time labels. */
const GUT_R = 46, GUT_B = 24, PAD_T = 12, PAD_L = 4, INSET = 8;

function buildCandles(pts: P[], n: number): C[] {
  if (pts.length < 2) return [];
  const per = Math.max(1, Math.ceil((pts.length - 1) / n));
  const out: C[] = [];
  for (let s = 1; s < pts.length; s += per) {
    const e = Math.min(pts.length - 1, s + per - 1);
    const o = pts[s - 1].p; let h = o, l = o, c = o;
    for (let j = s; j <= e; j++) { c = pts[j].p; h = Math.max(h, c); l = Math.min(l, c); }
    out.push({ o, h, l, c, i0: s - 1, i1: e });
  }
  return out;
}

/** Price of Yes over time, bet by bet. Line or candles, with a crosshair and a value chip that follow your finger or mouse. */
export function PriceChart({ history, createdAt, current }: { history: { t: string; p: number }[]; createdAt: string; current: number }) {
  const [mode, setMode] = useState<'line' | 'candles'>('line');
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [h, setH] = useState(220);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => { setW(Math.round(e.contentRect.width)); setH(e.contentRect.width < 520 ? 200 : 260); });
    ro.observe(el); return () => ro.disconnect();
  }, []);

  const pts: P[] = useMemo(() => {
    const a = [{ t: new Date(createdAt).getTime(), p: 5000 }, ...history.map((x) => ({ t: new Date(x.t).getTime(), p: x.p }))];
    a.push({ t: Date.now(), p: current });
    return a;
  }, [history, createdAt, current]);

  // Y scale on whole 5% steps, at least 20 points tall, always inside 0..100%, always showing 50%.
  const ps = pts.map((x) => x.p);
  let lo = Math.floor((Math.min(...ps, 5000) - 300) / 500) * 500, hi = Math.ceil((Math.max(...ps, 5000) + 300) / 500) * 500;
  if (hi - lo < 2000) { const mid = (hi + lo) / 2; lo = Math.floor((mid - 1000) / 500) * 500; hi = lo + 2000; }
  lo = Math.max(0, lo); hi = Math.min(10000, hi); if (hi - lo < 2000) { if (lo === 0) hi = 2000; else lo = 8000; }
  const span = hi - lo; const stepT = span <= 2500 ? 500 : span <= 5000 ? 1000 : 2500;
  const ticks: number[] = []; for (let v = Math.ceil(lo / stepT) * stepT; v <= hi; v += stepT) ticks.push(v);

  const plotR = Math.max(60, w - GUT_R), plotB = h - GUT_B;
  const x0 = PAD_L + INSET, x1 = plotR - INSET;
  const xi = (i: number) => x0 + (i / Math.max(1, pts.length - 1)) * (x1 - x0);
  const y = (p: number) => PAD_T + (1 - (p - lo) / Math.max(1, span)) * (plotB - PAD_T);
  const d = pts.map((q, i) => (i ? `H${xi(i).toFixed(1)}V${y(q.p).toFixed(1)}` : `M${xi(0).toFixed(1)},${y(q.p).toFixed(1)}`)).join('');
  const candles = buildCandles(pts, w < 520 ? 14 : 28);
  const lead = current >= 5000 ? 'var(--c-yes)' : 'var(--c-no)';
  const hi_ = hover !== null ? Math.max(0, Math.min(pts.length - 1, hover)) : null;
  const hp = hi_ !== null ? pts[hi_] : null;

  function move(e: React.PointerEvent) {
    const r = box.current!.getBoundingClientRect();
    const fx = (e.clientX - r.left - x0) / Math.max(1, x1 - x0);
    if (fx < -0.05 || fx > 1.05) { setHover(null); return; }
    setHover(Math.round(Math.min(1, Math.max(0, fx)) * (pts.length - 1)));
  }
  const tipLeft = hp ? Math.min(Math.max(xi(hi_!), 70), plotR - 70) : 0;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-[12.5px] text-muted">Chance of Yes, bet by bet</p>
        <div role="tablist" aria-label="Chart style" className="flex shrink-0 rounded-full bg-well p-0.5 hairline">
          {(['line', 'candles'] as const).map((k) => (
            <button key={k} role="tab" aria-selected={mode === k} onClick={() => setMode(k)} className={clsx('press h-8 rounded-full px-3 text-[12.5px] font-semibold', mode === k ? 'bg-raised text-ink shadow-[var(--shadow-soft)]' : 'text-muted')}>{k === 'line' ? 'Line' : 'Candles'}</button>
          ))}
        </div>
      </div>
      <div ref={box} className="relative w-full touch-none select-none" style={{ height: h }} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)}>
        {w ? (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Chart of the chance of Yes over time. Now ${Math.round(current / 100)}%.`} className="block overflow-visible">
            <defs>
              <linearGradient id="pc-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={lead} stopOpacity=".16" /><stop offset="100%" stopColor={lead} stopOpacity="0" /></linearGradient>
              <clipPath id="pc-plot"><rect x={PAD_L} y={0} width={plotR - PAD_L} height={plotB + 1} /></clipPath>
            </defs>
            {ticks.map((v) => (
              <g key={v}>
                <line x1={PAD_L} x2={plotR} y1={y(v)} y2={y(v)} stroke="var(--c-line)" strokeDasharray={v === 5000 ? '3 4' : undefined} />
                <text x={w - 2} y={y(v)} dy="0.35em" textAnchor="end" fontSize="11" className="num fill-[var(--c-muted)] font-mono">{Math.round(v / 100)}%</text>
              </g>
            ))}
            <line x1={PAD_L} x2={plotR} y1={plotB} y2={plotB} stroke="var(--c-line-2)" />
            <text x={x0} y={h - 6} fontSize="11" className="fill-[var(--c-muted)]">Opened</text>
            <text x={x1} y={h - 6} fontSize="11" textAnchor="end" className="fill-[var(--c-muted)]">Now</text>
            <g clipPath="url(#pc-plot)">
              {mode === 'line' ? (
                <>
                  <path d={`${d}V${plotB}H${x0}Z`} fill="url(#pc-fill)" />
                  <path d={d} fill="none" stroke={lead} strokeWidth="2" strokeLinejoin="round" className="pc-draw" />
                  <circle cx={x1} cy={y(current)} r="4.5" fill={lead} stroke="var(--c-card, #111)" strokeWidth="2" />
                </>
              ) : candles.map((c, i) => {
                const up = c.c >= c.o; const col = up ? 'var(--c-yes)' : 'var(--c-no)';
                const cx = (xi(c.i0) + xi(c.i1)) / 2; const slot = (x1 - x0) / Math.max(1, candles.length);
                const bw = Math.max(3, Math.min(16, slot * 0.6));
                const top = Math.min(y(c.o), y(c.c)), bh = Math.max(2, Math.abs(y(c.o) - y(c.c)));
                return (
                  <g key={i}>
                    {c.h !== c.l ? <line x1={cx} x2={cx} y1={y(c.h)} y2={y(c.l)} stroke={col} strokeWidth="1.5" /> : null}
                    <rect x={cx - bw / 2} width={bw} y={top} height={bh} rx="1.5" fill={col} />
                  </g>
                );
              })}
              {hp ? <line x1={xi(hi_!)} x2={xi(hi_!)} y1={PAD_T} y2={plotB} stroke="var(--c-line-2)" /> : null}
              {hp ? <circle cx={xi(hi_!)} cy={y(hp.p)} r="5" fill="var(--c-card, #111)" stroke={lead} strokeWidth="2" /> : null}
            </g>
          </svg>
        ) : null}
        {hp ? (
          <span className="num pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-raised px-2.5 py-1 font-mono text-[11.5px] text-muted shadow-[var(--shadow-soft)] hairline" style={{ left: tipLeft }}>
            {dateTime(new Date(hp.t).toISOString())} · <span className="font-semibold text-ink">{Math.round(hp.p / 100)}% Yes</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
