'use client';
import { LOGOS, Lockup, type LogoKey } from '@/components/brand/Marks';
export function LabNav({ k }: { k: LogoKey }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-6 sm:pt-5">
      <nav className="gp pointer-events-auto flex h-[60px] w-full max-w-[1180px] items-center gap-2 !rounded-full pl-3 pr-2.5 sm:pl-4" aria-label="Site">
        <a href="#" aria-label="Fair Call"><Lockup k={k} markClass="size-9" wordClass={k === 'peak' ? 'h-[15px]' : k === 'quote' ? 'h-[22px]' : 'h-[20px]'} /></a>
        <div className="mx-auto hidden items-center gap-1 md:flex">
          {['How it works', 'Markets', 'Proof', 'About'].map((n) => <a key={n} href="#" className="rounded-full px-4 py-2 text-[14.5px] font-medium text-[#c9c9d1] hover:text-white">{n}</a>)}
        </div>
        <a href="#" className="pill pill-w ml-auto !h-11 !px-5 !text-[14.5px] md:ml-0">Sign in</a>
      </nav>
    </header>
  );
}
export { LOGOS };
