'use client';
// Scroll story from docs/design/recipes/scroll-gsap.tsx: on desktop the panel stays put while the steps advance with scroll.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lock, Check } from '@/components/icons';
import clsx from 'clsx';

export const STEPS = [
  { k: 'Ask', title: 'Ask a yes or no question', body: 'Type it or say it. The referee spots vague words, names the web pages that will show the answer, and locks the rules on Solana before anyone bets.' },
  { k: 'Bet', title: 'Bet Yes or No', body: 'Start with 100 practice dollars. Prices move as people bet, so the chance you see is what the crowd thinks right now.' },
  { k: 'Settle', title: 'Get a verdict with proof', body: 'At the deadline three AI referees read the pages on their own. A vote counts only if its quote is really on the page. The result and a receipt go on Solana.' },
];

function Panel({ i }: { i: number }) {
  const box = 'rounded-[24px] bg-card p-6 shadow-[var(--shadow-lift)]';
  if (i === 0) return (
    <div className={box}>
      <p className="eyebrow">Your question</p>
      <p className="mt-2 text-[22px] font-semibold leading-snug tracking-[-0.02em]">Will it rain in Accra tomorrow?</p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <p className="rounded-[14px] bg-yes-soft p-3 text-[14px] leading-snug"><span className="eyebrow block text-yes">Yes means</span>At least 0.1 mm of rain is recorded in Accra.</p>
        <p className="rounded-[14px] bg-no-soft p-3 text-[14px] leading-snug"><span className="eyebrow block text-no">No means</span>No rain is recorded in Accra that day.</p>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-[14px] bg-well p-3">
        <span className="squircle grid size-9 place-items-center bg-yes text-on-accent [--r-lg:10px]"><Lock className="size-4" aria-hidden /></span>
        <p className="min-w-0 truncate font-mono text-[12px] text-muted">rules locked · fingerprint 4f2a9c81e0b7…</p>
      </div>
    </div>
  );
  if (i === 1) return (
    <div className={box}>
      <p className="eyebrow">Chance of Yes</p>
      <p className="num mt-1 text-[56px] font-semibold leading-none tracking-[-0.04em] text-yes">62%</p>
      <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-no/30"><span className="h-full w-[62%] rounded-full bg-yes" /></div>
      <div className="mt-6 grid grid-cols-2 gap-2">
        <span className="rounded-[14px] bg-yes-soft p-3 text-center text-[15px] font-semibold text-yes">Yes 62¢</span>
        <span className="rounded-[14px] bg-raised p-3 text-center text-[15px] font-semibold text-muted">No 38¢</span>
      </div>
      <div className="mt-3 flex gap-2">{['+$1', '+$5', '+$10'].map((c) => <span key={c} className="rounded-full bg-raised px-3 py-1.5 font-mono text-[12px]">{c}</span>)}</div>
      <p className="mt-4 rounded-full bg-ink py-3 text-center text-[15px] font-semibold text-page">Bet Yes · $5</p>
    </div>
  );
  return (
    <div className={box}>
      <div className="flex items-center justify-between"><p className="eyebrow">Verdict</p><p className="font-mono text-[12px] text-muted">3/3 agree</p></div>
      <p className="node-active mt-2 inline-block rounded-[14px] px-3 py-1 text-[44px] font-semibold leading-none tracking-[-0.04em] text-yes [--glow:var(--c-yes)]">YES</p>
      <ul className="mt-5 space-y-2">
        {['A', 'B', 'C'].map((r) => (
          <li key={r} className="flex items-center gap-3 rounded-[14px] bg-well p-2.5">
            <span className="grid size-7 place-items-center rounded-full bg-yes-soft text-yes"><Check className="size-3.5" aria-hidden /></span>
            <span className="text-[14px] font-medium">Referee {r}</span>
            <span className="ml-auto font-mono text-[11px] text-muted">FOUND ON PAGE 1</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 truncate font-mono text-[12px] text-muted">Solana receipt · 5Ed5r…ouZY ↗</p>
    </div>
  );
}

export function HowSteps() {
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [story, setStory] = useState(false);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    const on = () => setStory(mq.matches); on();
    mq.addEventListener('change', on); return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    if (!story || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: (s) => { setAt(Math.min(STEPS.length - 1, Math.floor(s.progress * STEPS.length * 0.999))); if (bar.current) gsap.set(bar.current, { scaleY: s.progress }); },
    });
    return () => st.kill();
  }, [story]);

  if (!story) {
    return (
      <section id="how" aria-labelledby="how-h" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8">
        <p className="eyebrow mb-4">How it works</p>
        <h2 id="how-h" className="display max-w-2xl text-[34px] font-semibold sm:text-[48px]">Three steps. Nothing to argue about.</h2>
        <ol className="mt-12 space-y-14">
          {STEPS.map((s, i) => (
            <li key={s.k} className="grid grid-cols-1 items-center gap-6 md:grid-cols-2 md:gap-12 [&>*]:min-w-0">
              <div><p className="font-mono text-[12px] text-faint">0{i + 1} · {s.k}</p><h3 className="mt-2 text-[24px] font-semibold tracking-[-0.02em]">{s.title}</h3><p className="mt-2 text-[16px] leading-relaxed text-muted">{s.body}</p></div>
              <Panel i={i} />
            </li>
          ))}
        </ol>
      </section>
    );
  }
  return (
    <section ref={root} id="how" aria-labelledby="how-h" className="relative h-[300vh]">
      <div className="sticky top-0 flex h-dvh items-center">
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-[1fr_1fr] items-center gap-16 px-8">
          <div>
            <p className="eyebrow mb-4">How it works</p>
            <h2 id="how-h" className="display text-[48px] font-semibold">Three steps. Nothing to argue about.</h2>
            <ol className="relative mt-10 space-y-6 pl-6">
              <span className="absolute inset-y-1 left-0 w-px bg-line-2" aria-hidden><span ref={bar} className="block h-full w-px origin-top scale-y-0 bg-ink" /></span>
              {STEPS.map((s, i) => (
                <li key={s.k} aria-current={i === at ? 'step' : undefined} className={clsx('transition-opacity duration-300', i === at ? 'opacity-100' : 'opacity-35')}>
                  <p className="font-mono text-[12px] text-faint">0{i + 1} · {s.k}</p>
                  <h3 className="mt-1 text-[22px] font-semibold tracking-[-0.02em]">{s.title}</h3>
                  <p className={clsx('mt-1.5 max-w-md text-[15.5px] leading-relaxed text-muted', i !== at && 'line-clamp-1')}>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative min-h-[420px]">
            <AnimatePresence mode="wait">
              <motion.div key={at} initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -24, filter: 'blur(6px)' }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}>
                <Panel i={at} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
