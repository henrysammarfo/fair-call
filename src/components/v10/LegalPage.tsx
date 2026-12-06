'use client';
import Link from 'next/link';
import { TideNav } from './TideNav';
import { FooterGrainient, useLenis } from './Landing';

/* Terms, Privacy and the USDC (Circle devnet) notice share one plain reading page: dark ref palette,
   one column, short numbered sections. Plain words on purpose: this is a hackathon build on devnet. */
export type LegalDoc = { slug: 'terms' | 'privacy' | 'disclaimer'; title: string; lede: string; updated: string; sections: [string, string[]][] };

const TABS: [LegalDoc['slug'], string][] = [['terms', 'Terms'], ['privacy', 'Privacy'], ['disclaimer', 'Practice money']];

export function LegalPage({ doc }: { doc: LegalDoc }) {
  useLenis();
  return (
    <div className="ref ref-dark min-h-dvh bg-[#050507] text-white">
      <TideNav />
      <main className="mx-auto max-w-[760px] px-5 pb-24 pt-28 [overflow-wrap:anywhere] sm:pt-36">
        <p className="font-mono text-[11.5px] uppercase tracking-[.14em] text-[#a1a1aa]">Legal · updated {doc.updated}</p>
        <h1 className="mt-4 text-[clamp(36px,6vw,56px)] font-semibold leading-[1.02] tracking-[-.03em]">{doc.title}</h1>
        <p className="mt-5 text-[17px] leading-[1.6] text-[#d4d4d8]">{doc.lede}</p>
        <nav aria-label="Legal pages" className="mt-8 flex flex-wrap gap-2">
          {TABS.map(([s, l]) => (
            <Link key={s} href={`/${s}`} aria-current={s === doc.slug ? 'page' : undefined} className={`inline-flex h-9 items-center rounded-full px-4 text-[13.5px] font-medium ring-1 ${s === doc.slug ? 'bg-white text-black ring-white' : 'bg-[#141414] text-[#d4d4d8] ring-white/10 hover:text-white'}`}>{l}</Link>
          ))}
        </nav>
        <ol className="mt-12 space-y-10">
          {doc.sections.map(([h, ps], i) => (
            <li key={h} className="border-t border-white/10 pt-6">
              <h2 className="flex items-baseline gap-3 text-[20px] font-semibold tracking-[-.01em]"><span className="font-mono text-[12px] text-[#a1a1aa]">{String(i + 1).padStart(2, '0')}</span>{h}</h2>
              {ps.map((p) => <p key={p.slice(0, 32)} className="mt-3 text-[15.5px] leading-[1.7] text-[#d4d4d8]">{p}</p>)}
            </li>
          ))}
        </ol>
        <p className="mt-14 rounded-[16px] bg-[#111113] p-5 text-[14.5px] leading-[1.65] text-[#d4d4d8] ring-1 ring-white/10">Questions about any of this? Open an issue on <a className="font-medium text-white underline underline-offset-4" href="https://github.com/henrysammarfo/ticket-fun/issues" target="_blank" rel="noreferrer">GitHub</a> or message <a className="font-medium text-white underline underline-offset-4" href="https://x.com/henrysammarfo" target="_blank" rel="noreferrer">@henrysammarfo on X</a>.</p>
      </main>
      <FooterGrainient />
    </div>
  );
}
