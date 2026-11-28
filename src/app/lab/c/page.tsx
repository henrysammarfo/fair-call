'use client';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { LabNav } from '../Nav';
import type { LogoKey } from '@/components/brand/Marks';
const Shader = dynamic(() => import('./Shader'), { ssr: false });

/* Direction C: "Tide" — full-bleed shader field, centered editorial type, a morphing glass market card (Wasim) that becomes the verdict. */
function Hero() {
  const q = useSearchParams(); const k = (['tally', 'quote', 'peak'].includes(q.get('logo') ?? '') ? q.get('logo') : 'tally') as LogoKey;
  return (
    <main className="lab grainx relative">
      <LabNav k={k} />
      <section className="relative flex min-h-[100svh] flex-col items-center overflow-hidden px-5 pb-10 pt-32 text-center sm:pt-36">
        <Shader />
        <div className="relative z-10 flex flex-col items-center">
          <span className="eyebrow-g mb-7"><i className="dot-live" />3 referees · 0 fees · on Solana</span>
          <h1 className="disp text-[clamp(50px,9.2vw,148px)]">Bet on anything.<br />Every call comes<br />with <span className="text-[#4ade80]" style={{ textShadow: '0 0 60px rgb(74 222 128 / .55)' }}>proof.</span></h1>
          <p className="mt-7 max-w-[560px] text-[17px] leading-[1.5] text-[#d0d0d9] sm:text-[19px]">Rules lock before the first bet. Three AI referees must quote the source. Every verdict is a receipt on Solana.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row"><a className="pill pill-w" href="#">Start with $100 practice</a><a className="pill pill-g" href="#">Watch a market settle</a></div>
        </div>
        <div className="gp relative z-10 mt-14 w-full max-w-[880px] overflow-hidden p-5 text-left sm:p-7">
          <div className="grid gap-6 sm:grid-cols-[1.1fr_1fr] sm:items-center">
            <div>
              <p className="mono text-[11px] uppercase tracking-[.1em] text-[#9a9aa6]">Money · settled</p>
              <p className="mt-2 text-[19px] font-semibold leading-snug text-white sm:text-[22px]">Will Bitcoin trade above 50,000 US dollars at the deadline?</p>
              <p className="mt-3 mono text-[12px] text-[#9a9aa6]">Rules locked · fingerprint 4f2a9c81…</p>
            </div>
            <div className="flex items-center gap-3">
              {['A', 'B', 'C'].map((r) => <div key={r} className="gp flex-1 !rounded-[18px] p-3 text-center"><p className="mono text-[11px] text-[#9a9aa6]">Ref {r}</p><p className="mt-1 text-[13px] font-semibold text-[#4ade80]">Yes ✓</p></div>)}
              <div className="rounded-[22px] bg-[#4ade80]/15 px-5 py-4 text-center" style={{ boxShadow: 'inset 0 0 0 1px #4ade80, 0 0 40px -4px #4ade80' }}><p className="disp text-[34px] text-[#4ade80]">YES</p></div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
export default function Page() { return <Suspense><Hero /></Suspense>; }
