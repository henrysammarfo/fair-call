'use client';
import clsx from 'clsx';
import Link from 'next/link';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import { type ReactNode, type ButtonHTMLAttributes, useEffect, useId, useState } from 'react';
import { AlertCircle, RotateCw, ShieldCheck } from '@/components/icons';

type Variant = 'primary' | 'accent' | 'soft' | 'ghost' | 'yes' | 'no' | 'dark';
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'md' | 'lg' | 'sm'; busy?: boolean; full?: boolean };
const sizes = { lg: 'h-14 px-7 text-[16px]', md: 'h-12 px-5 text-[15px]', sm: 'h-10 px-4 text-[14px]' };
const variants: Record<Variant, string> = {
  // Inverted ink button: white on dark, near black on light. The calm, premium default.
  primary: 'bg-ink text-page hover:opacity-90 shadow-[var(--shadow-soft)]',
  dark: 'bg-ink text-page hover:opacity-90',
  accent: 'bg-accent text-on-accent hover:opacity-90',
  soft: 'bg-accent-soft text-accent-ink hover:bg-accent/20',
  ghost: 'bg-raised text-ink hairline hover:bg-well',
  yes: 'bg-yes text-on-accent hover:opacity-90',
  no: 'bg-no text-on-accent hover:opacity-90',
};
export const btnClass = (variant: Variant = 'primary', size: 'md' | 'lg' | 'sm' = 'md', extra?: string) =>
  clsx('press inline-flex items-center justify-center gap-2 rounded-full font-semibold select-none whitespace-nowrap disabled:opacity-40 disabled:pointer-events-none', sizes[size], variants[variant], extra);

export function Button({ variant = 'primary', size = 'md', busy, full, className, children, disabled, ...rest }: BtnProps) {
  return (
    <button {...rest} disabled={disabled || busy} className={btnClass(variant, size, clsx(full && 'w-full', className))}>
      {busy ? <span className="inline-flex gap-1" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-pulse rounded-full bg-current" style={{ animationDelay: `${i * 150}ms` }} />)}</span> : null}
      <span className="inline-flex min-w-0 items-center gap-2 truncate">{children}</span>
    </button>
  );
}

export function LinkButton({ href, children, variant = 'primary', size = 'md', className }: { href: string; children: ReactNode; variant?: Variant; size?: 'md' | 'lg' | 'sm'; className?: string }) {
  return <Link href={href} className={btnClass(variant, size, className)}>{children}</Link>;
}

export function Card({ children, className, as: As = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' }) {
  return <As className={clsx('card', className)}>{children}</As>;
}

export function Pill({ tone = 'neutral', children, className }: { tone?: 'neutral' | 'yes' | 'no' | 'accent' | 'warn'; children: ReactNode; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold leading-none whitespace-nowrap',
      tone === 'neutral' && 'bg-well text-ink-2 hairline', tone === 'yes' && 'bg-yes-soft text-yes', tone === 'no' && 'bg-no-soft text-no',
      tone === 'accent' && 'bg-accent-soft text-accent-ink', tone === 'warn' && 'bg-warn-soft text-warn', className)}>{children}</span>
  );
}

export const LockedSeal = () => <Pill tone="yes"><ShieldCheck className="size-3.5" aria-hidden />Rules locked</Pill>;

export function Skeleton({ className }: { className?: string }) { return <div className={clsx('skeleton', className)} aria-hidden />; }

export function Empty({ icon, title, text, action, bare }: { icon: ReactNode; title: string; text: string; action?: ReactNode; bare?: boolean }) {
  return (
    <div className={clsx(!bare && 'card', 'flex flex-col items-center px-6 py-12 text-center')}>
      <span className="fci-tile fci-tile-solid fci-tile-empty mb-5 !size-16 !rounded-[20px]">{icon}</span>
      <h2 className="text-[19px] font-semibold">{title}</h2>
      <p className="mt-1.5 max-w-sm text-[15px] leading-relaxed text-muted">{text}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card flex flex-col items-start gap-3 !border-no/30 p-5 sm:flex-row sm:items-center">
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
    <div className={clsx('h-1.5 w-full overflow-hidden rounded-full bg-no/25', className)} aria-hidden>
      <motion.div className="h-full rounded-full bg-yes" initial={false}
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

export function Sparkline({ points, className, fill = true }: { points: number[]; className?: string; fill?: boolean }) {
  const gid = useId();
  const pts = points.length > 1 ? points : [5000, points[0] ?? 5000];
  const w = 320, h = 96;
  const lo = Math.min(...pts), hi = Math.max(...pts); const pad = Math.max(300, (hi - lo) * 0.25); const min = lo - pad, max = hi + pad;
  const xy = pts.map((p, i) => [(i / (pts.length - 1)) * w, h - 8 - ((p - min) / Math.max(1, max - min)) * (h - 16)] as const);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={clsx('w-full', className)} aria-hidden>
      <defs><linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="currentColor" stopOpacity=".22" /><stop offset="100%" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
      {fill ? <path d={`${d} L${w},${h} L0,${h} Z`} fill={`url(#${gid})`} /> : null}
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}
