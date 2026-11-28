'use client';
// From docs/design/recipes/motion-recipes.tsx (shared transitions, MotionRoot, MorphButton, Segmented, RollingNumber, Stack).
import { AnimatePresence, motion, MotionConfig, useSpring, useTransform, type Transition } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import clsx from 'clsx';

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const springSnappy: Transition = { type: 'spring', visualDuration: 0.25, bounce: 0.15 };
export const springSoft: Transition = { type: 'spring', visualDuration: 0.4, bounce: 0.2 };
export const springLazy: Transition = { type: 'spring', visualDuration: 0.6, bounce: 0.1 };

export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={springSoft}>{children}</MotionConfig>;
}

export type MorphState = 'idle' | 'loading' | 'done' | 'error';
/** A button that tells you what it is doing: idle label, then a working label, then a done label. No spinner without words. */
export function MorphButton({ state, labels, onClick, disabled, className, tone = 'accent', type = 'button' }: {
  state: MorphState; labels: { idle: ReactNode; loading: ReactNode; done: ReactNode; error?: ReactNode };
  onClick?: () => void; disabled?: boolean; className?: string; tone?: 'accent' | 'yes' | 'no' | 'ink'; type?: 'button' | 'submit';
}) {
  const bg = state === 'done' ? 'bg-yes text-on-accent' : state === 'error' ? 'bg-no text-on-accent'
    : tone === 'yes' ? 'bg-yes text-on-accent' : tone === 'no' ? 'bg-no text-on-accent' : tone === 'ink' ? 'bg-ink text-page' : 'bg-accent text-on-accent';
  return (
    <motion.button layout type={type} onClick={onClick} disabled={disabled || state === 'loading'} whileTap={{ scale: 0.97 }} transition={springSnappy}
      aria-live="polite" aria-busy={state === 'loading'} data-state={state}
      className={clsx('relative inline-flex items-center justify-center overflow-hidden font-semibold transition-[background-color,opacity] duration-200 disabled:cursor-not-allowed', state === 'idle' && disabled ? 'bg-raised text-muted' : bg, className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={state} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }} transition={{ duration: 0.18, ease: EASE_OUT }} className="inline-flex items-center gap-2">
          {state === 'idle' ? labels.idle : state === 'loading' ? labels.loading : state === 'done' ? labels.done : (labels.error ?? labels.idle)}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export function Segmented<T extends string>({ value, onChange, options, id, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; id: string; className?: string }) {
  return (
    <div role="tablist" className={clsx('inline-flex gap-0.5 rounded-full bg-raised p-1 shadow-[var(--shadow-soft)]', className)}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={clsx('relative h-9 rounded-full px-4 text-[13.5px] font-medium transition-colors duration-150', value === o.value ? 'text-ink' : 'text-muted hover:text-ink-2')}>
          {value === o.value && <motion.span layoutId={`seg-${id}`} transition={springSnappy} className="absolute inset-0 rounded-full bg-card shadow-[var(--shadow-lift)]" />}
          <span className="relative inline-flex items-center gap-1.5">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function RollingNumber({ value, format = (n: number) => n.toFixed(0), className }: { value: number; format?: (n: number) => string; className?: string }) {
  const mv = useSpring(value, { visualDuration: 0.5, bounce: 0 });
  const text = useTransform(mv, (v) => format(v));
  useEffect(() => { mv.set(value); }, [value, mv]);
  return <motion.span className={clsx('num', className)}>{text}</motion.span>;
}

export function Stack<T extends { id: string }>({ items, render, className }: { items: T[]; render: (t: T) => ReactNode; className?: string }) {
  return (
    <ul className={clsx('grid gap-2', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((t) => (
          <motion.li key={t.id} layout initial={{ opacity: 0, y: -12, scale: 0.98, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(4px)' }} transition={springSoft}>{render(t)}</motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
