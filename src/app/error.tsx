'use client';
import { AlertCircle } from 'lucide-react';
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-no-soft text-no"><AlertCircle className="size-7" aria-hidden /></span>
      <h1 className="mt-5 text-[24px] font-semibold">Something went wrong</h1>
      <p className="mt-2 max-w-sm text-[16px] text-muted">It is on us, not you. Try again, and if it keeps happening, come back in a minute.</p>
      <button onClick={reset} className="press mt-7 inline-flex h-12 items-center rounded-full bg-accent px-6 text-[16px] font-semibold text-on-accent">Try again</button>
    </div>
  );
}
