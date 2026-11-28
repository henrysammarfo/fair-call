'use client';
// From docs/design/recipes/connector.tsx: glow wire with a travelling pulse. Adds a vertical mode and theme-aware resting colour.
import { motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';

type P = { x: number; y: number };
export function GlowWire({ from, to, active, dim = false, color = '#a78bfa', hot = '#f0abfc', delay = 0, vertical = false, pulse = true }: {
  from: P; to: P; active: boolean; dim?: boolean; color?: string; hot?: string; delay?: number; vertical?: boolean; pulse?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const d = vertical
    ? (() => { const dy = (to.y - from.y) * 0.5; return `M ${from.x} ${from.y} C ${from.x} ${from.y + dy}, ${to.x} ${to.y - dy}, ${to.x} ${to.y}`; })()
    : (() => { const dx = (to.x - from.x) * 0.5; return `M ${from.x} ${from.y} C ${from.x + dx} ${from.y}, ${to.x - dx} ${to.y}, ${to.x} ${to.y}`; })();
  const lit = active && !dim;
  return (
    <g>
      <defs>
        <filter id={`glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id={`pulse-${id}`} gradientUnits="userSpaceOnUse" x1={from.x} y1={from.y} x2={to.x} y2={to.y}>
          <stop offset="0" stopColor={color} /><stop offset="1" stopColor={hot} />
        </linearGradient>
      </defs>
      <path d={d} fill="none" stroke="var(--c-line-2)" strokeWidth={1.5} />
      <motion.path d={d} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" filter={lit ? `url(#glow-${id})` : undefined}
        initial={false} animate={{ pathLength: active ? 1 : 0, opacity: active ? (dim ? 0.28 : 1) : 0 }}
        transition={{ duration: reduce ? 0 : 0.9, ease: [0.77, 0, 0.175, 1], delay: reduce ? 0 : delay }} />
      {lit && pulse && !reduce && (
        <motion.path d={d} fill="none" stroke={`url(#pulse-${id})`} strokeWidth={3} strokeLinecap="round" filter={`url(#glow-${id})`}
          pathLength={1} strokeDasharray="0.08 1" initial={{ strokeDashoffset: 0.08 }} animate={{ strokeDashoffset: -1 }}
          transition={{ duration: 1.6, ease: 'linear', repeat: Infinity, delay: delay + 0.9 }} />
      )}
      <circle cx={from.x} cy={from.y} r={3} fill={active ? color : 'var(--c-line-2)'} />
      <circle cx={to.x} cy={to.y} r={3} fill={lit ? color : 'var(--c-line-2)'} />
    </g>
  );
}
