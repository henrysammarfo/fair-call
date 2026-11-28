'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { LabNav } from '../Nav';
import type { LogoKey } from '@/components/brand/Marks';

/* Direction B: "Glass bench" — Marcelo-style widget grid with glowing orbs, Anuar glow wires between referee nodes. */
function Orb({ c, className }: { c: string; className?: string }) {
  return <span aria-hidden className={`absolute rounded-full ${className}`} style={{ background: `radial-gradient(circle at 35% 30%, #fff 0, ${c} 18%, transparent 68%)`, filter: 'blur(.5px)', boxShadow: `0 0 60px 10px ${c}55, 0 0 140px 30px ${c}22` }} />;
}
function Hero() {
  const q = useSearchParams(); const k = (['tally', 'quote', 'peak'].includes(q.get('logo') ?? '') ? q.get('logo') : 'quote') as LogoKey;
  return (
    <main className="lab grainx relative">
      <LabNav k={k} />
      <section className="relative mx-auto grid min-h-[100svh] max-w-[1280px] items-center gap-10 px-5 pb-16 pt-28 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:pt-24">
        <div aria-hidden className="orb -left-48 top-10 size-[520px] bg-[#4f46e5]/25" /><div aria-hidden className="orb right-[-120px] top-[30%] size-[520px] bg-[#0ea5e9]/20" /><div aria-hidden className="orb bottom-[-200px] left-[30%] size-[480px] bg-[#22c55e]/14" />
        <div className="relative z-10">
          <span className="eyebrow-g mb-6"><i className="dot-live" />Live on Solana devnet</span>
          <h1 className="disp text-[clamp(52px,7.2vw,112px)]">Bet on<br />anything.<br /><span className="text-white/40">See the proof.</span></h1>
          <p className="mt-7 max-w-[470px] text-[18px] leading-[1.5] text-[#b7b7c2]">Three AI referees read the page, quote it word for word, and put the verdict on Solana. If they can&apos;t agree, everyone gets a refund.</p>
          <div className="mt-8 flex flex-wrap gap-3"><a className="pill pill-w" href="#">Start with $100 practice</a><a className="pill pill-g" href="#">Watch a market settle</a></div>
        </div>
        {/* widget bench */}
        <div className="relative z-10 grid grid-cols-6 gap-3.5 sm:gap-4">
          <div className="gp col-span-4 row-span-2 overflow-hidden p-5 sm:p-6">
            <p className="mono text-[11px] uppercase tracking-[.1em] text-[#9a9aa6]">Chance of Yes</p>
            <p className="disp mt-2 text-[72px] text-white sm:text-[92px]">62<span className="text-[.5em] text-white/50">%</span></p>
            <svg viewBox="0 0 300 90" className="mt-3 w-full" aria-hidden><defs><linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4ade80" stopOpacity=".38" /><stop offset="1" stopColor="#4ade80" stopOpacity="0" /></linearGradient></defs>
              <path d="M0 70 C30 62 50 74 80 58 S130 48 160 40 S220 52 250 24 L300 14 V90 H0Z" fill="url(#bf)" /><path d="M0 70 C30 62 50 74 80 58 S130 48 160 40 S220 52 250 24 L300 14" fill="none" stroke="#4ade80" strokeWidth="2.4" style={{ filter: 'drop-shadow(0 0 6px #4ade80)' }} /><circle cx="300" cy="14" r="4" fill="#fff" style={{ filter: 'drop-shadow(0 0 8px #4ade80)' }} /></svg>
            <Orb c="#4ade80" className="-right-10 -top-10 size-28 opacity-60" />
          </div>
          <div className="gp relative col-span-2 grid place-items-center overflow-hidden p-4">
            <Orb c="#8b5cf6" className="size-24" />
            <p className="relative mt-24 mono text-[11px] uppercase tracking-[.1em] text-[#cfcfd8]">3 referees</p>
          </div>
          <div className="gp col-span-2 p-4">
            <p className="mono text-[11px] uppercase tracking-[.1em] text-[#9a9aa6]">Verdict</p>
            <p className="disp mt-2 text-[46px] text-[#4ade80]" style={{ textShadow: '0 0 30px rgb(74 222 128 / .6)' }}>YES</p>
          </div>
          <div className="gp col-span-6 overflow-hidden p-5 sm:col-span-3 sm:p-6">
            <p className="mono text-[11px] uppercase tracking-[.1em] text-[#9a9aa6]">Referees</p>
            <svg viewBox="0 0 260 120" className="mt-2 w-full" aria-hidden>
              {[[40, 22], [40, 60], [40, 98]].map(([x, y], i) => <path key={i} d={`M${x + 22} ${y} C 110 ${y}, 120 60, 190 60`} fill="none" stroke="#4ade80" strokeWidth="1.6" strokeDasharray="4 6" style={{ animation: 'wire 1.4s linear infinite', filter: 'drop-shadow(0 0 4px #4ade80)' }} />)}
              {[[40, 22, 'A'], [40, 60, 'B'], [40, 98, 'C']].map(([x, y, l]) => <g key={String(l)}><rect x={Number(x) - 18} y={Number(y) - 13} width="40" height="26" rx="9" fill="rgb(255 255 255 / .08)" stroke="rgb(255 255 255 / .2)" /><text x={Number(x) + 2} y={Number(y) + 4.5} textAnchor="middle" fontSize="12" fill="#e8e8ee" fontFamily="monospace">{String(l)} ✓</text></g>)}
              <rect x="190" y="42" width="56" height="36" rx="12" fill="rgb(74 222 128 / .16)" stroke="#4ade80" style={{ filter: 'drop-shadow(0 0 10px #4ade80)' }} /><text x="218" y="65" textAnchor="middle" fontSize="14" fontWeight="700" fill="#4ade80">YES</text>
            </svg>
          </div>
          <div className="gp col-span-6 p-5 sm:col-span-3 sm:p-6">
            <p className="mono text-[11px] uppercase tracking-[.1em] text-[#9a9aa6]">What ran</p>
            <div className="mt-3 space-y-2.5">{[['Read pages', 62, '6.0s'], ['Referees', 28, '2.1s'], ['Quote check', 4, '1ms'], ['Solana', 44, '2.2s']].map(([l, w, t]) => (
              <div key={String(l)} className="grid grid-cols-[92px_1fr_38px] items-center gap-3 text-[12.5px] text-[#c4c4cd]"><span>{l}</span><span className="h-[5px] rounded-full bg-white/8"><i className="block h-full rounded-full bg-[#4ade80]" style={{ width: `${w}%`, boxShadow: '0 0 12px #4ade80' }} /></span><span className="mono text-right text-[#9a9aa6]">{t}</span></div>))}</div>
          </div>
        </div>
      </section>
    </main>
  );
}
export default function Page() { return <Suspense><Hero /></Suspense>; }
