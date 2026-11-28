// from docs/design/recipes/spotlight.ts — sets --mx/--my for .spotlight cards (effects.css #4). One listener, rAF-throttled.
export function bindSpotlight(root: HTMLElement = document.body) {
  let raf = 0; let last: PointerEvent | null = null;
  const onMove = (e: PointerEvent) => { last = e; if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (!last) return;
    const el = (last.target as HTMLElement | null)?.closest<HTMLElement>('.spotlight'); if (!el) return;
    const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${last.clientX - r.left}px`); el.style.setProperty('--my', `${last.clientY - r.top}px`); }); };
  root.addEventListener('pointermove', onMove, { passive: true });
  return () => { root.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
}
