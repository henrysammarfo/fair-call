/** Ticket brand. The mark (Option B, "Punch T") is a T whose bar is an admit-one ticket with side notches,
 *  and whose stem drops a lit stub (the moment your ticket is in). Custom drawn, no stock glyphs.
 *  Gradients live once in <LogoDefs/> (rendered in the root layout) so every copy shares ids. */
export function LogoDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden focusable="false">
      <defs>
        <linearGradient id="tk-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#26262d" /><stop offset="1" stopColor="#0b0b0e" /></linearGradient>
        <linearGradient id="tk-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".42" /><stop offset=".5" stopColor="#fff" stopOpacity=".04" /><stop offset="1" stopColor="#fff" stopOpacity=".14" /></linearGradient>
        <linearGradient id="tk-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d9dbe3" /></linearGradient>
        <filter id="tk-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
    </svg>
  );
}
const Tile = () => (<><rect x=".5" y=".5" width="63" height="63" rx="18" fill="url(#tk-bg)" /><rect x=".5" y=".5" width="63" height="63" rx="18" fill="none" stroke="url(#tk-rim)" /></>);
/** Option A, "Stub" (default): one tilted ticket, notches, perforation, lit punch. */
export function MarkStub({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <Tile />
      <g transform="rotate(-14 32 32)">
        <path d="M14 22a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v4.2a5.8 5.8 0 0 0 0 11.6V42a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4v-4.2a5.8 5.8 0 0 0 0-11.6Z" fill="url(#tk-paper)" />
        <path d="M38 21.5v21" stroke="#0b0b0e" strokeOpacity=".35" strokeWidth="1.6" strokeDasharray="2.2 2.6" strokeLinecap="round" />
        <circle cx="26" cy="32" r="4.6" fill="var(--lit, #4ade80)" filter="url(#tk-glow)" />
      </g>
    </svg>
  );
}
/** Option B, "Punch T": the letter T where the bar is a ticket and the stem drops a lit stub. */
export function MarkPunchT({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <Tile />
      <path d="M13 17a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v2.4a3.6 3.6 0 0 0 0 7.2V29a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3v-2.4a3.6 3.6 0 0 0 0-7.2Z" fill="url(#tk-paper)" />
      <rect x="27" y="35" width="10" height="11" rx="2.5" fill="#f4f4f5" />
      <rect x="27" y="48" width="10" height="7" rx="2.5" fill="var(--lit, #4ade80)" filter="url(#tk-glow)" />
    </svg>
  );
}
/** Option C, "Combo": two stubs fanned, the front one lit, for two-leg tickets. */
export function MarkCombo({ className = 'size-8' }: { className?: string }) {
  const stub = 'M0 4a4 4 0 0 1 4-4h22a4 4 0 0 1 4 4v3.4a4.6 4.6 0 0 0 0 9.2V20a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4v-3.4a4.6 4.6 0 0 0 0-9.2Z';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <Tile />
      <path d={stub} transform="translate(13 15) rotate(-12)" fill="#f4f4f5" fillOpacity=".38" />
      <g transform="translate(19 26) rotate(8)">
        <path d={stub} fill="url(#tk-paper)" />
        <path d="M21 3.5v17" stroke="#0b0b0e" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="2 2.4" strokeLinecap="round" />
        <circle cx="10.5" cy="12" r="3.8" fill="var(--lit, #4ade80)" filter="url(#tk-glow)" />
      </g>
    </svg>
  );
}
/** Henry picked Option B (5 Dec 2026). A and C stay only for the logo options sheet. */
export const LogoMark = MarkPunchT;
/** Wordmark: "ticket" set tight in the display face, the full stop is the lit punch. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`display inline-flex items-baseline text-[23px] font-semibold leading-none tracking-[-0.055em] ${className}`}>
      ticket<span aria-hidden className="ml-[2px] inline-block size-[6px] translate-y-[-1px] rounded-full bg-lit shadow-[0_0_10px_var(--lit)]" />
    </span>
  );
}
export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? 'text-ink'}`}>
      <LogoMark className="size-9" />
      <Wordmark />
      <span className="sr-only">Ticket</span>
    </span>
  );
}
