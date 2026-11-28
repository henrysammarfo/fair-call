import Link from 'next/link';
import { Logo } from '@/components/Logo';
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Logo className="mb-10" />
      <p className="num text-[80px] font-semibold leading-none tracking-[-0.05em] text-accent/30">404</p>
      <h1 className="mt-3 text-[26px] font-semibold tracking-[-0.02em]">This page drifted away</h1>
      <p className="mt-2 max-w-sm text-[16px] text-muted">The link may be old or mistyped. The markets are still here.</p>
      <Link href="/markets" className="press mt-8 inline-flex h-12 items-center rounded-full bg-accent px-6 text-[16px] font-semibold text-on-accent">Go to markets</Link>
    </div>
  );
}
