import { LOGOS, Lockup, type LogoKey } from '@/components/brand/Marks';
const CONTEXT: Record<LogoKey, string> = { tally: 'Tally', quote: 'Quote', peak: 'Peak' };
export default function Logos() {
  return (
    <div className="lab grainx relative p-6 sm:p-10">
      <div aria-hidden className="orb -left-40 top-0 size-[520px] bg-[#4f46e5]/25" /><div aria-hidden className="orb right-0 top-1/3 size-[520px] bg-[#f97316]/16" />
      <div className="relative z-10 mx-auto grid max-w-[1300px] gap-8">
        {(Object.keys(LOGOS) as LogoKey[]).map((k, i) => {
          const L = LOGOS[k];
          return (
            <section key={k} className="gp grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.25fr_1fr]">
              <div>
                <p className="mono text-[11px] uppercase tracking-[.1em] text-[#9a9aa6]">Concept {i + 1} · {CONTEXT[k]}</p>
                <div className="mt-5 flex h-[190px] items-center rounded-[22px] bg-black/30 px-8"><L.Word className={k === 'peak' ? 'h-[54px] w-auto' : 'h-[96px] w-auto'} /></div>
                <p className="mt-4 max-w-[520px] text-[15px] leading-relaxed text-[#b7b7c2]">{L.note}</p>
              </div>
              <div className="grid content-start gap-4">
                <div className="gp !rounded-full flex h-[60px] items-center gap-3 pl-3 pr-3"><Lockup k={k} markClass="size-9" wordClass={k === 'peak' ? 'h-[15px]' : k === 'quote' ? 'h-[22px]' : 'h-[20px]'} /><span className="ml-auto rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-black">Sign in</span></div>
                <div className="flex items-end gap-5">
                  <L.Mark className="size-[112px] drop-shadow-[0_20px_40px_rgba(74,222,128,.25)]" id={`ic-${k}`} />
                  <L.Mark className="size-14" id={`m-${k}`} /><L.Mark className="size-8" id={`s-${k}`} />
                  <div className="flex items-center gap-2 rounded-t-xl bg-[#1b1b20] px-3 py-2 text-[12px] text-[#c9c9d1]"><L.Mark className="size-4" id={`f-${k}`} />Fair Call · Markets</div>
                </div>
                <div className="flex items-center justify-between rounded-[18px] bg-white/5 px-5 py-4"><Lockup k={k} markClass="size-8" wordClass={k === 'peak' ? 'h-[13px]' : k === 'quote' ? 'h-[20px]' : 'h-[18px]'} /><span className="mono text-[11px] text-[#9a9aa6]">Program on Solana devnet</span></div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
