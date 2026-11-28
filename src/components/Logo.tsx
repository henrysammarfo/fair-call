import { WordTally } from '@/components/brand/Marks';
/** The Tally brand: a glass tile with two bars, the second with a lit cap, plus the custom "faircall" wordmark.
 *  Gradients live once in <LogoDefs/> (rendered in the root layout, never display:none), so every copy of the
 *  mark renders crisply, including copies inside a closed drawer, and server and client ids always match. */
export function LogoDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden focusable="false">
      <defs>
        <linearGradient id="fclogo-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24242a" /><stop offset="1" stopColor="#0c0c0f" /></linearGradient>
        <linearGradient id="fclogo-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".42" /><stop offset=".5" stopColor="#fff" stopOpacity=".04" /><stop offset="1" stopColor="#fff" stopOpacity=".14" /></linearGradient>
        <filter id="fclogo-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
    </svg>
  );
}
export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect x=".5" y=".5" width="63" height="63" rx="18" fill="url(#fclogo-bg)" />
      <rect x=".5" y=".5" width="63" height="63" rx="18" fill="none" stroke="url(#fclogo-rim)" />
      <g transform="translate(6.8 0) skewX(-12)"><rect x="19" y="15" width="10" height="34" rx="5" fill="#f4f4f5" />
        <path d="M35 28h10v16a5 5 0 0 1-10 0Z" fill="#f4f4f5" />
        <path d="M35 20a5 5 0 0 1 10 0v8H35Z" fill="var(--lit, #4ade80)" filter="url(#fclogo-glow)" /></g>
    </svg>
  );
}
export function Logo({ className, word = 'h-[19px]' }: { className?: string; word?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? 'text-ink'}`}>
      <LogoMark className="size-9" />
      <WordTally className={`w-auto ${word}`} />
    </span>
  );
}
