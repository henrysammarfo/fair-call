'use client';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { api } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import { amount, sideWord, shareUrl, xIntent } from '@/lib/share';
import type { WinCard } from '@/lib/winsql';
import { X, Check, ArrowUpRight } from '@/components/icons';

/** A short burst of confetti on a canvas. Skipped entirely when the person asks for reduced motion. */
function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    cv.width = w * dpr; cv.height = h * dpr; ctx.scale(dpr, dpr);
    const css = getComputedStyle(document.documentElement);
    const colors = [css.getPropertyValue('--c-yes').trim() || '#4ade80', css.getPropertyValue('--c-accent').trim() || '#8fb4ff', '#f5f5f7', '#ffb27a', '#fbbf24'];
    const N = w < 500 ? 90 : 150;
    const ps = Array.from({ length: N }, (_, i) => {
      const left = i % 2 === 0;
      const a = (left ? 1 : -1) * (0.12 + Math.random() * 0.5); // radians from straight up, aimed at the middle
      const v = 9 + Math.random() * 9;
      return { x: left ? w * 0.12 : w * 0.88, y: h * 0.72, vx: Math.sin(a) * v, vy: -Math.cos(a) * v * 1.25, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4, s: 6 + Math.random() * 6, c: colors[i % colors.length], t: Math.random() };
    });
    let raf = 0; const t0 = performance.now();
    const tick = (now: number) => {
      const el = now - t0;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - el / 2600); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s * (0.35 + 0.3 * Math.abs(Math.sin(p.r * 2 + p.t * 6))));
        ctx.restore();
      }
      if (el < 2700) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[81] h-full w-full" aria-hidden />;
}

type Phase = 'idle' | 'busy' | 'done' | 'error';

/** Shows "You won" once per win, the next time the person opens the app, on any device. Seen is saved on the server. */
export function WinCelebration() {
  const { me, reload } = useSession();
  const reduce = useReducedMotion();
  const [queue, setQueue] = useState<WinCard[]>([]);
  const [collect, setCollect] = useState<{ phase: Phase; msg?: string }>({ phase: 'idle' });
  const [dl, setDl] = useState<Phase>('idle');
  const asked = useRef(false);
  const card = queue[0];

  const check = useCallback(async () => {
    try { const r = await api<{ wins: WinCard[] }>('/api/wins'); if (r.wins.length) setQueue((q) => (q.length ? q : r.wins)); } catch { /* quiet: this is a bonus, never block the app */ }
  }, []);

  useEffect(() => {
    if (!me) return;
    if (!asked.current) { asked.current = true; check(); }
    const vis = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, [me, check]);

  // Mark it seen the moment it is on screen, so a reload or another device never shows it twice.
  useEffect(() => {
    if (!card) return;
    setCollect({ phase: card.collected ? 'done' : 'idle' }); setDl('idle');
    api(`/api/wins/${card.id}/seen`, { method: 'POST' }).catch(() => {});
  }, [card]);

  const close = useCallback(() => setQueue((q) => q.slice(1)), []);
  useEffect(() => {
    if (!card) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [card, close]);

  async function doCollect() {
    if (!card) return;
    setCollect({ phase: 'busy' });
    try {
      const r = await api<{ amount: string }>(`/api/markets/${card.slug}/collect`, { method: 'POST' });
      setQueue((q) => q.map((x, i) => (i === 0 ? { ...x, payout: r.amount, collected: true } : x)));
      setCollect({ phase: 'done' }); reload().catch(() => {});
    } catch (e) { setCollect({ phase: 'error', msg: e instanceof Error ? e.message : 'That did not go through. Try again.' }); }
  }
  async function download() {
    if (!card) return;
    setDl('busy');
    try {
      const res = await fetch(`/api/og/win/${card.id}`); if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a'); a.href = url; a.download = card.kind === 'refund' ? 'fair-call-stake-back.png' : 'fair-call-win.png'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000); setDl('done');
    } catch { setDl('error'); }
  }

  const win = card?.kind === 'win';
  const more = queue.length > 1;
  return (
    <AnimatePresence>
      {card ? (
        <div key={card.id} className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="win-title">
          {win && !reduce ? <Confetti /> : null}
          <motion.button aria-label="Close" className="absolute inset-0 bg-black/55 backdrop-blur-[3px]" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }} />
          <motion.div data-testid="win-card"
            className="relative w-full overflow-hidden rounded-t-[30px] bg-solid p-6 pb-[max(env(safe-area-inset-bottom),24px)] shadow-[var(--sh-lift)] sm:max-w-[440px] sm:rounded-[30px] sm:p-7"
            initial={reduce ? { opacity: 0 } : { y: '100%' }} animate={reduce ? { opacity: 1 } : { y: 0 }} exit={reduce ? { opacity: 0 } : { y: '100%' }}
            transition={reduce ? { duration: 0.2 } : { type: 'spring', visualDuration: 0.48, bounce: 0.12 }}>
            {/* The one moment of colour: a soft glow of the result behind the number. */}
            <div aria-hidden className={clsx('pointer-events-none absolute -top-24 left-1/2 h-56 w-[120%] -translate-x-1/2 rounded-full blur-3xl', win ? 'bg-yes-soft' : 'bg-warn-soft')} />
            <div className="mx-auto mb-5 h-1.5 w-10 rounded-full bg-line-2 sm:hidden" aria-hidden />
            <div className="relative flex items-start justify-between gap-4">
              <p className={clsx('font-mono text-[11.5px] font-medium uppercase tracking-[.14em]', win ? 'text-yes' : 'text-warn')}>{win ? 'You called it' : 'No clear answer'}</p>
              <button onClick={close} className="press -m-2.5 grid size-11 place-items-center rounded-full text-muted hover:bg-well focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" aria-label="Close"><X className="size-5" /></button>
            </div>
            <h2 id="win-title" className="display relative mt-2 text-[40px] font-semibold leading-[1] tracking-[-0.045em] sm:text-[46px]">{win ? 'You won' : 'You got your stake back'}</h2>
            <p className="relative mt-5 flex items-baseline gap-2">
              <span className={clsx('num text-[52px] font-semibold leading-none tracking-[-0.04em]', win ? 'text-yes' : 'text-ink')}>{win ? '+' : ''}{amount(card.payout)}</span>
              <span className="font-mono text-[15px] font-medium text-muted">{card.token}</span>
            </p>
            <p className="relative mt-5 text-[15.5px] leading-snug text-ink-2">{card.question}</p>
            <dl className="relative mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line hairline">
              <div className="bg-solid p-3.5"><dt className="font-mono text-[10.5px] uppercase tracking-[.12em] text-muted">Your call</dt><dd className="mt-1 text-[16px] font-semibold">{win ? sideWord(card.side) : 'Refunded'}</dd></div>
              <div className="bg-solid p-3.5"><dt className="font-mono text-[10.5px] uppercase tracking-[.12em] text-muted">You put in</dt><dd className="num mt-1 text-[16px] font-semibold">{amount(card.stake)} {card.token}</dd></div>
            </dl>
            {!win ? <p className="relative mt-3 text-[13.5px] text-muted">The referees could not agree with checked quotes, so nobody won and everyone got back what they put in. It is already in your balance.</p> : null}

            <div className="relative mt-6 flex flex-col gap-2.5">
              {win ? (
                collect.phase === 'done' ? (
                  <p className="flex h-12 items-center justify-center gap-2 rounded-full bg-yes-soft text-[15px] font-semibold text-yes" role="status"><Check className="size-4" aria-hidden />In your balance</p>
                ) : (
                  <button onClick={doCollect} disabled={collect.phase === 'busy'} aria-busy={collect.phase === 'busy'}
                    className="press h-12 rounded-full bg-ink text-[15px] font-semibold text-page hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-70">
                    {collect.phase === 'busy' ? 'Collecting…' : `Collect ${amount(card.payout)} ${card.token}`}
                  </button>
                )
              ) : null}
              {collect.phase === 'error' ? <p className="text-center text-[13.5px] text-no" role="alert">{collect.msg}</p> : null}
              <div className="grid grid-cols-2 gap-2.5">
                <a href={xIntent(card)} target="_blank" rel="noopener noreferrer"
                  className={clsx('press inline-flex h-12 items-center justify-center gap-2 rounded-full text-[15px] font-semibold hairline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent', win && collect.phase !== 'done' ? 'bg-raised hover:bg-well' : 'bg-ink text-page hover:opacity-90')}>
                  <svg viewBox="0 0 24 24" className="size-[15px]" fill="currentColor" aria-hidden><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L2.8 2h6.4l4.4 5.9L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" /></svg>
                  Share on X
                </a>
                <button onClick={download} disabled={dl === 'busy'}
                  className="press h-12 rounded-full bg-raised text-[15px] font-semibold hairline hover:bg-well focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-70">
                  {dl === 'busy' ? 'Saving…' : dl === 'done' ? '✓ Saved' : dl === 'error' ? 'Try again' : 'Download image'}
                </button>
              </div>
              <div className="mt-1 flex items-center justify-between text-[14px]">
                <a href={shareUrl(card.id)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-muted hover:text-ink">See share card<ArrowUpRight className="size-3.5" aria-hidden /></a>
                <button onClick={close} className="press rounded-full px-3 py-2 font-semibold text-ink hover:bg-well">{more ? `Next (${queue.length - 1} more)` : 'Done'}</button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
