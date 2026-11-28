'use client';
import clsx from 'clsx';
import Link from 'next/link';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import { type ReactNode, type ButtonHTMLAttributes, useEffect, useState } from 'react';
import { AlertCircle, RotateCw, ShieldCheck, Loader2 } from 'lucide-react';

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'soft' | 'ghost' | 'yes' | 'no' | 'dark'; size?: 'md' | 'lg' | 'sm'; busy?: boolean; full?: boolean };
export function Button({ variant = 'primary', size = 'md', busy, full, className, children, disabled, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      disabled={disabled || busy}
      className={clsx(
        'press inline-flex items-center justify-center gap-2 rounded-full font-semibold select-none whitespace-nowrap',
        'disabled:opacity-50 disabled:pointer-events-none',
        size === 'lg' && 'h-14 px-7 text-[17px]', size === 'md' && 'h-12 px-5 text-[16px]', size === 'sm' && 'h-11 px-4 text-[15px]',
        variant === 'primary' && 'bg-accent text-white shadow-[0_6px_20px_rgba(61,107,245,.35)] hover:bg-accent-ink',
        variant === 'dark' && 'bg-ink text-white hover:bg-ink-2',
        variant === 'soft' && 'bg-accent-soft text-accent-ink hover:bg-[#dfe8ff]',
        variant === 'ghost' && 'bg-white/70 text-ink border border-line hover:bg-white',
        variant === 'yes' && 'bg-yes-soft text-yes hover:bg-[#d9f0e5]',
        variant === 'no' && 'bg-no-soft text-no hover:bg-[#fbe0de]',
        full && 'w-full', className)}
    >
      {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
      <span className="inline-flex min-w-0 items-center gap-2 truncate">{children}</span>
    </button>
  );
}

export function LinkButton({ href, children, variant = 'primary', size = 'md', className }: { href: string; children: ReactNode; variant?: BtnProps['variant']; size?: BtnProps['size']; className?: string }) {
  return (
    <Link href={href} className={clsx('press inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap',
      size === 'lg' ? 'h-14 px-7 text-[17px]' : size === 'sm' ? 'h-11 px-4 text-[15px]' : 'h-12 px-5 text-[16px]',
      variant === 'primary' && 'bg-accent text-white shadow-[0_6px_20px_rgba(61,107,245,.35)] hover:bg-accent-ink',
      variant === 'dark' && 'bg-ink text-white hover:bg-ink-2',
      variant === 'soft' && 'bg-accent-soft text-accent-ink',
      variant === 'ghost' && 'bg-white/70 text-ink border border-line hover:bg-white', className)}>
      {children}
    </Link>
  );
}

export function Card({ children, className, as: As = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' }) {
  return <As className={clsx('card', className)}>{children}</As>;
}

export function Pill({ tone = 'neutral', children, className }: { tone?: 'neutral' | 'yes' | 'no' | 'accent' | 'warn'; children: ReactNode; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold leading-none whitespace-nowrap',
      tone === 'neutral' && 'bg-[#eef2f8] text-ink-2', tone === 'yes' && 'bg-yes-soft text-yes', tone === 'no' && 'bg-no-soft text-no',
      tone === 'accent' && 'bg-accent-soft text-accent-ink', tone === 'warn' && 'bg-warn-soft text-warn', className)}>{children}</span>
  );
}

export const LockedSeal = () => <Pill tone="yes"><ShieldCheck className="size-3.5" aria-hidden />Rules locked</Pill>;

export function Skeleton({ className }: { className?: string }) { return <div className={clsx('skeleton', className)} aria-hidden />; }

export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent">{icon}</div>
      <h2 className="text-[19px] font-semibold">{title}</h2>
      <p className="mt-1.5 max-w-sm text-[15px] leading-relaxed text-muted">{text}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card flex flex-col items-start gap-3 border-no/20 p-5 sm:flex-row sm:items-center">
      <AlertCircle className="size-6 shrink-0 text-no" aria-hidden />
      <p className="flex-1 text-[15px] text-ink-2">{message}</p>
      {onRetry ? <Button variant="ghost" size="sm" onClick={onRetry}><RotateCw className="size-4" aria-hidden />Try again</Button> : null}
    </div>
  );
}

export function FadeIn({ children, delay = 0, className, y = 12 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  // Same first render on server and client; MotionConfig reducedMotion="user" drops the movement for people who ask for less motion.
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay, ease: [0.23, 1, 0.32, 1] }}>{children}</motion.div>
  );
}

/** Chance bar: Yes share in green, the rest stays calm grey. */
export function ChanceBar({ bps, className }: { bps: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={clsx('h-2 w-full overflow-hidden rounded-full bg-[#edf1f7]', className)} aria-hidden>
      <motion.div className="h-full rounded-full bg-gradient-to-r from-[#34c38f] to-[#0f9d6b]" initial={false}
        animate={{ width: `${Math.min(99, Math.max(1, bps / 100))}%` }} transition={{ duration: reduce ? 0 : 0.6, ease: [0.23, 1, 0.32, 1] }} />
    </div>
  );
}

/** Number that rolls when it changes. */
export function Roll({ value, className }: { value: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={clsx('num relative inline-flex overflow-hidden', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: reduce ? 0 : '60%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: reduce ? 0 : '-60%', opacity: 0 }}
          transition={{ duration: reduce ? 0.15 : 0.35, ease: [0.23, 1, 0.32, 1] }}>{value}</motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Sparkline({ points, className }: { points: number[]; className?: string }) {
  const pts = points.length > 1 ? points : [5000, points[0] ?? 5000];
  const w = 320, h = 96;
  const min = Math.min(...pts, 4000), max = Math.max(...pts, 6000);
  const xy = pts.map((p, i) => [(i / (pts.length - 1)) * w, h - 8 - ((p - min) / Math.max(1, max - min)) * (h - 16)] as const);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={clsx('w-full', className)} aria-hidden>
      <defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#3d6bf5" stopOpacity=".18" /><stop offset="100%" stopColor="#3d6bf5" stopOpacity="0" /></linearGradient></defs>
      <path d={`${d} L${w},${h} L0,${h} Z`} fill="url(#sg)" />
      <path d={d} fill="none" stroke="#3d6bf5" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}
