import { WordTicket } from '@/components/brand/WordTicket';
/** The Ticket brand (Henry's pick, Option B "Punch T"): a glass tile with a T whose bar is an admit-one ticket
 *  and whose stem drops a lit stub, plus the custom "ticket" wordmark (same cut as the Fair Call wordmark).
 *  Gradients live once in <LogoDefs/> (rendered in the root layout, never display:none), so every copy of the
 *  mark renders crisply, including copies inside a closed drawer, and server and client ids always match. */
export function LogoDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden focusable="false">
      <defs>
        <linearGradient id="fclogo-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24242a" /><stop offset="1" stopColor="#0c0c0f" /></linearGradient>
        <linearGradient id="fclogo-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".42" /><stop offset=".5" stopColor="#fff" stopOpacity=".04" /><stop offset="1" stopColor="#fff" stopOpacity=".14" /></linearGradient>
        <linearGradient id="fclogo-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d9dbe3" /></linearGradient>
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
      <path d="M13 17a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v2.4a3.6 3.6 0 0 0 0 7.2V29a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3v-2.4a3.6 3.6 0 0 0 0-7.2Z" fill="url(#fclogo-paper)" />
      <rect x="27" y="35" width="10" height="11" rx="2.5" fill="#f4f4f5" />
      <rect x="27" y="48" width="10" height="7" rx="2.5" fill="var(--lit, #4ade80)" filter="url(#fclogo-glow)" />
    </svg>
  );
}
export function Logo({ className, word = 'h-[19px]' }: { className?: string; word?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? 'text-ink'}`}>
      <LogoMark className="size-9" />
      <WordTicket className={`w-auto ${word} translate-y-[1px]`} />
    </span>
  );
}
