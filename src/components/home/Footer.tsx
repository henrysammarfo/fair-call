import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { SITE } from '@/components/site/brands';
export function SiteFooter() {
  const cols: [string, [string, string][]][] = [
    ['App', [['/now', 'Now'], ['/tickets', 'My tickets'], ['/new', 'New combo'], ['/account', 'Account']]],
    ['Learn', [['/how-it-works', 'How it works'], ['/numbers', 'Numbers'], ['/about', 'About'], [SITE.docs, 'Docs']]],
    ['Legal', [['/terms', 'Terms'], ['/privacy', 'Privacy'], ['/disclaimer', 'Test money']]],
  ];
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div><Logo /><p className="mt-4 max-w-[300px] text-[14px] leading-[1.6] text-muted">Yes or no tickets on real numbers, settled on Solana by rules locked before anyone stakes. Devnet test money. Not audited.</p>
          <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block font-mono text-[11.5px] text-muted underline underline-offset-4">ticket_oracle {SITE.program.slice(0, 4)}…{SITE.program.slice(-4)} on devnet</a></div>
        {cols.map(([h, ls]) => (
          <div key={h}><p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-muted">{h}</p>
            <ul className="mt-3 space-y-2">{ls.map(([href, l]) => <li key={href}>{href.startsWith('http') ? <a href={href} target="_blank" rel="noreferrer" className="text-[14.5px] text-ink-2 hover:text-ink">{l}</a> : <Link href={href} className="text-[14.5px] text-ink-2 hover:text-ink">{l}</Link>}</li>)}</ul></div>
        ))}
      </div>
      <p className="mx-auto max-w-[1180px] px-5 pb-10 text-[12.5px] text-faint sm:px-8">Built in Accra by Henry Sam Marfo for the Solana Perps &amp; Prediction Markets hackathon, on pm-AMM bet vaults. MIT licensed.</p>
    </footer>
  );
}
