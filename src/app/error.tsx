'use client';
import Link from 'next/link';
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[70dvh] flex-col justify-center px-5 py-16 sm:px-10">
      <div className="mx-auto w-full max-w-xl">
        <p className="eyebrow text-no">Something broke</p>
        <h1 className="display mt-4 text-[clamp(34px,1rem+3vw,52px)] font-semibold">That one is on us, <span className="text-muted">not you.</span></h1>
        <p className="mt-4 text-[17px] leading-relaxed text-muted">Try again, and if it keeps happening, come back in a minute.</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <button onClick={reset} className="press inline-flex h-14 items-center justify-center rounded-full bg-ink px-7 text-[16px] font-semibold text-page">Try again</button>
          <Link href="/" className="press inline-flex h-14 items-center justify-center rounded-full bg-raised px-7 text-[16px] font-semibold">Home</Link>
        </div>
      </div>
    </div>
  );
}
