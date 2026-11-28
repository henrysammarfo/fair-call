export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return (
    <span className={`relative inline-grid shrink-0 place-items-center rounded-[30%] bg-[linear-gradient(135deg,#6f93ff,#3d6bf5)] shadow-[0_4px_12px_rgba(61,107,245,.35)] ${className}`} aria-hidden>
      <svg viewBox="0 0 40 40" className="size-full">
        <path d="M11 24.5c0-3 2.4-5.4 5.4-5.4.5-3 3.1-5.1 6.1-5.1 3.4 0 6.2 2.7 6.2 6.1v.2c1.9.4 3.3 2.1 3.3 4.1 0 2.3-1.9 4.1-4.2 4.1H16.4c-3 0-5.4-1.5-5.4-4z" fill="#fff" opacity=".96" />
        <path d="M17.2 23.6l2.6 2.6 5.2-5.4" fill="none" stroke="#3d6bf5" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ''}`}>
      <LogoMark />
      <span className="text-[19px] font-semibold tracking-[-0.02em] text-ink">Fair Call</span>
    </span>
  );
}
