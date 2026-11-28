import Link from 'next/link';
import { Logo } from '@/components/Logo';
export default function NotFound() {
  return (
    <div className="grain flex min-h-dvh flex-col px-5 py-6 sm:px-10">
      <Link href="/" aria-label="Fair Call home"><Logo /></Link>
      <main className="mx-auto my-auto w-full max-w-xl py-16">
        <p className="eyebrow">Error 404 · page not found</p>
        <h1 className="display mt-4 text-[clamp(40px,1rem+4vw,64px)] font-semibold">No market here. <span className="text-muted">Not even a refund.</span></h1>
        <p className="mt-4 text-[17px] leading-relaxed text-muted">The link may be old or mistyped. Everything else is where you left it.</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href="/markets" className="press inline-flex h-14 items-center justify-center rounded-full bg-ink px-7 text-[16px] font-semibold text-page">Go to markets</Link>
          <Link href="/" className="press inline-flex h-14 items-center justify-center rounded-full bg-raised px-7 text-[16px] font-semibold">Home</Link>
        </div>
      </main>
    </div>
  );
}
