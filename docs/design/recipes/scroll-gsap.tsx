'use client';
// design-standard/recipes/scroll-gsap.tsx — Lenis smooth scroll + GSAP ScrollTrigger pinned, scrubbed story.
import { useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ReactLenis, type LenisRef } from 'lenis/react';
import { useEffect } from 'react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* Lenis drives scroll; GSAP's ticker drives Lenis so ScrollTrigger and Lenis stay frame-locked. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    function update(time: number) { lenisRef.current?.lenis?.raf(time * 1000); }
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    const lenis = lenisRef.current?.lenis;
    lenis?.on('scroll', ScrollTrigger.update);
    return () => { gsap.ticker.remove(update); lenis?.off('scroll', ScrollTrigger.update); };
  }, []);
  return <ReactLenis root options={{ autoRaf: false, lerp: 0.1, smoothWheel: true }} ref={lenisRef}>{children}</ReactLenis>;
}

/* Pinned "how it works": section pins, steps advance with scroll, progress bar scrubs. */
export function PinnedSteps({ steps }: { steps: { title: string; body: string }[] }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
      const items = gsap.utils.toArray<HTMLElement>('.step');
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: `+=${steps.length * 80}%`, pin: true, scrub: 0.6, snap: { snapTo: 1 / (steps.length - 1), duration: 0.4, ease: 'power3.out' } },
      });
      tl.fromTo('.progress-fill', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: steps.length - 1 }, 0);
      items.forEach((el, i) => {
        if (i === 0) return;
        tl.fromTo(items[i - 1], { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -24, duration: 0.4 }, i - 0.5)
          .fromTo(el, { autoAlpha: 0, y: 24, filter: 'blur(6px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.4 }, i - 0.3);
      });
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <section ref={root} style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', position: 'relative' }}>
      <div style={{ position: 'relative', width: 'min(680px, 90vw)', minHeight: 220 }}>
        {steps.map((s, i) => (
          <article key={s.title} className="step" style={{ position: i ? 'absolute' : 'relative', inset: 0 }}>
            <p className="eyebrow">Step {i + 1}</p><h3>{s.title}</h3><p>{s.body}</p>
          </article>
        ))}
        <div style={{ height: 2, background: 'var(--line-2)', marginTop: 32 }}><div className="progress-fill" style={{ height: '100%', background: 'var(--fg)', transformOrigin: 'left' }} /></div>
      </div>
    </section>
  );
}
