'use client';
// design-standard/recipes/motion-recipes.tsx — Motion (motion.dev) recipes. Typechecked against motion@14.
import { AnimatePresence, motion, MotionConfig, useMotionValue, useSpring, useTransform, useReducedMotion, stagger, type Transition } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/* ---------- shared transitions (use these, don't invent new ones) ---------- */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const springSnappy: Transition = { type: 'spring', visualDuration: 0.25, bounce: 0.15 }; // buttons, tabs, toggles
export const springSoft: Transition = { type: 'spring', visualDuration: 0.4, bounce: 0.2 };    // cards, sheets, layout
export const springLazy: Transition = { type: 'spring', visualDuration: 0.6, bounce: 0.1 };    // hero / big objects

/* Wrap the app once: honours the OS reduced-motion setting for every motion.* below. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={springSoft}>{children}</MotionConfig>;
}

/* 1. HERO ENTRANCE — non-uniform stagger, blur-in (Emil choreograph; Scrolltide / Filmagic heroes). */
const list = { hidden: {}, show: { transition: { delayChildren: stagger(0.07, { ease: 'easeOut' }) } } };
const lead = { hidden: { opacity: 0, y: 16, filter: 'blur(8px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE_OUT } } };
const support = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } } };
export function HeroIntro({ title, sub, ctas }: { title: ReactNode; sub: ReactNode; ctas: ReactNode }) {
  return (
    <motion.div variants={list} initial="hidden" animate="show">
      <motion.h1 variants={lead} className="hero-title">{title}</motion.h1>
      <motion.p variants={support} className="hero-sub">{sub}</motion.p>
      <motion.div variants={support} className="hero-ctas">{ctas}</motion.div>
    </motion.div>
  );
}

/* 2. MORPHING BUTTON — idle → loading → success, width animates with layout (heyyashd "Invite → ✓ Sent"). */
type BtnState = 'idle' | 'loading' | 'done';
export function MorphButton({ onAction, label, doneLabel }: { onAction: () => Promise<void>; label: string; doneLabel: string }) {
  const [state, setState] = useState<BtnState>('idle');
  async function run() {
    if (state !== 'idle') return;
    setState('loading');
    try { await onAction(); setState('done'); setTimeout(() => setState('idle'), 1800); } catch { setState('idle'); }
  }
  return (
    <motion.button layout onClick={run} whileTap={{ scale: 0.97 }} transition={springSnappy}
      className="btn btn-primary" data-state={state} aria-live="polite" aria-busy={state === 'loading'}
      style={{ background: state === 'done' ? 'var(--yes)' : undefined }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={state} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }} transition={{ duration: 0.18, ease: EASE_OUT }} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          {state === 'idle' && label}
          {state === 'loading' && <><span className="spinner" aria-hidden />Working…</>}
          {state === 'done' && <>✓ {doneLabel}</>}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/* 3. SEGMENTED TABS — shared-layout pill (layoutId). Every tab app in the refs does this. */
export function Segmented<T extends string>({ value, onChange, options, id }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; id: string }) {
  return (
    <div role="tablist" className="seg" style={{ display: 'inline-flex', padding: 4, gap: 2, borderRadius: 999, background: 'var(--surface-2)', boxShadow: 'var(--shadow-1)' }}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          style={{ position: 'relative', height: 32, padding: '0 14px', borderRadius: 999, border: 0, background: 'transparent', color: value === o.value ? 'var(--fg)' : 'var(--fg-3)', font: '500 13px/1 var(--font-sans)', cursor: 'pointer' }}>
          {value === o.value && <motion.span layoutId={`seg-${id}`} transition={springSnappy} style={{ position: 'absolute', inset: 0, borderRadius: 999, background: 'var(--surface)', boxShadow: 'var(--shadow-2)' }} />}
          <span style={{ position: 'relative' }}>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/* 4. AVATAR STACK — new avatar springs in, siblings shift (heyyashd "Share project"). */
export function AvatarStack({ people, max = 5 }: { people: { id: string; src?: string; hue: number }[]; max?: number }) {
  const shown = people.slice(0, max); const extra = people.length - shown.length;
  return (
    <div style={{ display: 'flex' }}>
      <AnimatePresence initial={false} mode="popLayout">
        {shown.map((p, i) => (
          <motion.span key={p.id} layout initial={{ scale: 0.5, opacity: 0, y: -6 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.5, opacity: 0 }} transition={springSoft}
            style={{ width: 32, height: 32, borderRadius: 999, marginLeft: i ? -8 : 0, flexShrink: 0, boxShadow: '0 0 0 2px var(--surface)',
              background: p.src ? `center/cover url(${p.src})` : `radial-gradient(circle at 30% 30%, hsl(${p.hue} 95% 72%), hsl(${p.hue + 40} 85% 52%))` }} />
        ))}
        {extra > 0 && <motion.span layout key="extra" className="num" style={{ marginLeft: -8, height: 32, minWidth: 32, padding: '0 8px', borderRadius: 999, display: 'grid', placeItems: 'center', background: 'var(--surface-2)', boxShadow: '0 0 0 2px var(--surface)', fontSize: 12 }}>+{extra}</motion.span>}
      </AnimatePresence>
    </div>
  );
}

/* 5. ROLLING NUMBER — price/odds change without layout jitter. (Production: @number-flow/react.) */
export function RollingNumber({ value, format = (n: number) => n.toFixed(0) }: { value: number; format?: (n: number) => string }) {
  const mv = useSpring(value, { visualDuration: 0.5, bounce: 0 });
  const text = useTransform(mv, (v) => format(v));
  useEffect(() => { mv.set(value); }, [value, mv]);
  return <motion.span className="num" style={{ fontVariantNumeric: 'tabular-nums' }}>{text}</motion.span>;
}

/* 6. MAGNETIC / TILT — pointer-driven springs; writes motion values, never React state, per frame. */
export function TiltCard({ children, max = 8 }: { children: ReactNode; max?: number }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5), py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 320, damping: 24 });
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 320, damping: 24 });
  return (
    <motion.div
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height); }}
      onPointerLeave={() => { px.set(0.5); py.set(0.5); }}
      style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 900, transformStyle: 'preserve-3d' }}>
      {children}
    </motion.div>
  );
}

/* 7. BOTTOM SHEET — drag to dismiss with velocity, drawer easing (Jupiter-style bet ticket).
   Production: prefer `vaul` (Drawer) which also handles focus trap + scroll lock. */
export function Sheet({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            style={{ position: 'fixed', inset: 0, background: 'rgb(0 0 0 / .55)', backdropFilter: 'blur(4px)', zIndex: 50 }} />
          <motion.div key="sheet" role="dialog" aria-modal="true" aria-label={label}
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.48, ease: [0.32, 0.72, 0, 1] }}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.05, bottom: 0.6 }}
            onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 500) onClose(); }}
            style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 51, maxHeight: '88dvh', overflow: 'auto', background: 'var(--surface)', borderRadius: '28px 28px 0 0', boxShadow: 'var(--shadow-3)', padding: '8px 20px max(20px, env(safe-area-inset-bottom))' }}>
            <div aria-hidden style={{ width: 40, height: 5, borderRadius: 99, background: 'var(--line-2)', margin: '4px auto 16px' }} />
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* 8. NOTIFICATION STACK — collapse/expand list with popLayout (heyyashd "Focus" toggle). */
export function Stack<T extends { id: string }>({ items, render }: { items: T[]; render: (t: T) => ReactNode }) {
  return (
    <ul style={{ display: 'grid', gap: 8, listStyle: 'none', padding: 0, margin: 0 }}>
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((t) => (
          <motion.li key={t.id} layout initial={{ opacity: 0, y: -12, scale: 0.98, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(4px)' }} transition={springSoft}>{render(t)}</motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

/* 9. SCROLL-LINKED (Motion) — progress of an element through the viewport drives transforms. */
import { useScroll } from 'motion/react';
export function ParallaxMedia({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1, 1.08]);
  return <div ref={ref} style={{ overflow: 'hidden', borderRadius: 'var(--r-xl)' }}><motion.div style={{ y, scale }}>{children}</motion.div></div>;
}
