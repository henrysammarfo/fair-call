import type { ReactNode } from 'react';
import { TideNav } from '@/components/v10/TideNav';
import { SiteFooter } from './Footer';
export function ReadPage({ kicker, title, lede, children }: { kicker: string; title: ReactNode; lede: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-page">
      <TideNav />
      <main className="mx-auto max-w-[860px] px-5 pb-20 pt-28 [overflow-wrap:anywhere] sm:px-8 sm:pt-36">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-muted">{kicker}</p>
        <h1 className="display mt-4 text-[clamp(38px,6.4vw,64px)] font-semibold leading-[1] tracking-[-0.05em]">{title}</h1>
        <p className="mt-5 text-[17.5px] leading-[1.6] text-ink-2">{lede}</p>
        <div className="mt-12 space-y-5">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
export function Block({ n, h, children }: { n: string; h: string; children: ReactNode }) {
  return (
    <section className="rounded-[26px] bg-card p-6 hairline sm:p-7">
      <p className="font-mono text-[12px] text-muted">{n}</p>
      <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.015em]">{h}</h2>
      <div className="mt-3 space-y-3 text-[15.5px] leading-[1.65] text-ink-2">{children}</div>
    </section>
  );
}
