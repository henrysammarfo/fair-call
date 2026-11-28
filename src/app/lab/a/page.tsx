'use client';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { LabNav } from '../Nav';
import type { LogoKey } from '@/components/brand/Marks';
const Scene = dynamic(() => import('./Scene'), { ssr: false });

function Hero() {
  const q = useSearchParams(); const k = (['tally', 'quote', 'peak'].includes(q.get('logo') ?? '') ? q.get('logo') : 'peak') as LogoKey;
  return (
    <main className="lab grainx relative">
      <LabNav k={k} />
      <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden md:block md:h-[100svh] md:min-h-[720px]">
        <div className="orb -left-40 top-1/3 size-[620px] bg-[#1d4ed8]/25" /><div className="orb -right-32 top-0 size-[560px] bg-[#f97316]/18" /><div className="orb bottom-[-320px] left-1/2 size-[560px] bg-[#16a34a]/10" />
        <div aria-hidden className="absolute inset-0 opacity-[.5]" style={{ background: 'radial-gradient(50% 55% at 72% 45%, rgb(99 102 241 / .20), transparent 70%)' }} />
        {/* giant editorial type sits behind the object */}
        <h1 className="disp pointer-events-none relative left-0 z-0 mx-[4vw] mb-6 mt-[42svh] select-none text-[clamp(52px,17vw,84px)] md:absolute md:left-[4vw] md:top-[15svh] md:m-0 md:text-[clamp(64px,10.6vw,190px)]">
          Every call<br />comes with<br /><span className="text-white/45">proof.</span>
        </h1>
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[62svh] [mask-image:linear-gradient(#000_78%,transparent)] md:inset-0 md:h-auto md:[mask-image:none]"><Scene k={k} /></div>
        <div className="relative z-20 px-[4vw] pb-8 sm:pb-12 md:absolute md:inset-x-0 md:bottom-0">
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[460px]">
              <span className="eyebrow-g mb-5"><i className="dot-live" />Live on Solana devnet</span>
              <p className="text-[17px] leading-[1.45] text-[#b7b7c2] sm:text-[19px]">Bet Yes or No on anything. Rules lock before the first bet, three AI referees must quote the source, and every verdict is a receipt on Solana.</p>
              <div className="mt-6 flex flex-wrap gap-3"><a className="pill pill-w" href="#">Start with $100 practice</a><a className="pill pill-g" href="#">Watch a market settle</a></div>
            </div>
            <div className="gp hidden w-[300px] p-5 md:block">
              <p className="mono text-[11px] uppercase tracking-[.1em] text-[#9a9aa6]">Latest verdict</p>
              <p className="mt-2 text-[15px] leading-snug text-[#e6e6ec]">Will Bitcoin trade above 50,000 US dollars?</p>
              <div className="mt-4 flex items-end justify-between"><span className="disp text-[44px] text-[#4ade80]" style={{ textShadow: '0 0 28px rgb(74 222 128 / .55)' }}>YES</span><span className="mono text-[12px] text-[#9a9aa6]">3 of 3 referees<br />quote found</span></div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
export default function Page() { return <Suspense><Hero /></Suspense>; }
