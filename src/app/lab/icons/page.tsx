'use client';
import * as I from '@/components/icons';
import { MarkTally } from '@/components/brand/Marks';
const names = Object.keys(I).filter((k) => k !== 'IconTile') as (keyof typeof I)[];
function Grid({ light }: { light?: boolean }) {
  return (
    <div data-theme={light ? 'light' : 'dark'} className={light ? 'ref-light' : ''} style={{ background: light ? '#f4f1ec' : '#050507', color: light ? '#17120d' : '#f5f5f7', padding: 28, borderRadius: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
        <MarkTally className="size-10" id={light ? 'ml' : 'md'} />
        <p className="font-mono text-[12px] uppercase tracking-[.1em] opacity-70">Fair Call icons · {light ? 'light' : 'dark'} · 24 grid · 1.9 stroke · pill caps · one lit part</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 12 }}>
        {names.map((n) => { const C = I[n] as React.ComponentType<{ className?: string }>; return (
          <div key={n} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <I.IconTile><C /></I.IconTile>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><C className="size-4" /><C className="size-6" /></div>
            <span className="font-mono text-[9.5px] opacity-60">{n}</span>
          </div>); })}
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 26, alignItems: 'center' }}>
        <I.IconTile tone="lit" className="!size-16 !rounded-[20px]"><I.ShieldCheck className="!size-8" /></I.IconTile>
        <I.IconTile tone="solid" className="!size-16 !rounded-[20px]"><I.LayoutGrid className="!size-8" /></I.IconTile>
        <I.IconTile className="!size-16 !rounded-[20px]"><I.Lock className="!size-8" /></I.IconTile>
        <I.IconTile className="!size-16 !rounded-[20px]"><I.Mic className="!size-8" /></I.IconTile>
        <span className="ml-4 inline-flex h-12 items-center gap-2 rounded-full px-5 text-[15px] font-semibold" style={{ background: light ? '#17120d' : '#f5f5f7', color: light ? '#fff' : '#050507' }}>Start with $100<I.ArrowRight className="size-5" /></span>
        <span className="inline-flex h-12 items-center gap-2 rounded-full px-5 text-[15px] font-semibold" style={{ boxShadow: 'inset 0 0 0 1px rgb(128 128 128 / .3)' }}><I.Receipt className="size-5" />See the receipt</span>
        <div className="ml-auto flex gap-5">{[I.LayoutGrid, I.PlusCircle, I.Ticket, I.ShieldCheck, I.UserRound].map((C, i) => <C key={i} className="size-[22px]" style={{ opacity: i === 0 ? 1 : .55 }} />)}</div>
      </div>
    </div>
  );
}
export default function Page() { return <main style={{ background: '#111', padding: 24, display: 'grid', gap: 24, width: 1400 }}><Grid /><Grid light /></main>; }
