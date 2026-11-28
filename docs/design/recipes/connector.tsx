'use client';
// design-standard/recipes/connector.tsx — Anuar_DesignX "Connections in the node editor" glow wire + travelling pulse.
// Fair Call use: Source → Referee A/B/C → Verdict → Solana receipt.
import { motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';

export function GlowWire({ from, to, active, color = '#a78bfa', hot = '#f0abfc', delay = 0 }: {
  from: { x: number; y: number }; to: { x: number; y: number }; active: boolean; color?: string; hot?: string; delay?: number;
}) {
  const id = useId();
  const reduce = useReducedMotion();
  const dx = (to.x - from.x) * 0.5;
  const d = `M ${from.x} ${from.y} C ${from.x + dx} ${from.y}, ${to.x - dx} ${to.y}, ${to.x} ${to.y}`; // horizontal S-curve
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
      {/* resting wire: dim hairline */}
      <path d={d} fill="none" stroke="rgb(255 255 255 / .10)" strokeWidth={1.5} />
      {/* lit wire draws in when active */}
      <motion.path d={d} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" filter={`url(#glow-${id})`}
        initial={false} animate={{ pathLength: active ? 1 : 0, opacity: active ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.9, ease: [0.77, 0, 0.175, 1], delay }} />
      {/* travelling hot spot: short dash moving along the path */}
      {active && !reduce && (
        <motion.path d={d} fill="none" stroke={`url(#pulse-${id})`} strokeWidth={3} strokeLinecap="round" filter={`url(#glow-${id})`}
          pathLength={1} strokeDasharray="0.08 1" initial={{ strokeDashoffset: 0.08 }} animate={{ strokeDashoffset: -1 }}
          transition={{ duration: 1.6, ease: 'linear', repeat: Infinity, delay: delay + 0.9 }} />
      )}
      {/* port dots */}
      <circle cx={from.x} cy={from.y} r={3} fill={active ? '#fff' : 'rgb(255 255 255 / .3)'} filter={active ? `url(#glow-${id})` : undefined} />
      <circle cx={to.x} cy={to.y} r={3} fill={active ? '#fff' : 'rgb(255 255 255 / .3)'} filter={active ? `url(#glow-${id})` : undefined} />
    </g>
  );
}
