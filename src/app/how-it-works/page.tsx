import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import { PageHero } from '@/components/site/PageHero';
import { HowSteps } from '@/components/site/HowSteps';
import { HeroCircuit } from '@/components/circuit/HeroCircuit';
import { ProofSection, FairSection, Faq, FinalCta } from '@/components/site/sections';

export const metadata: Metadata = { title: 'How it works · Fair Call', description: 'Rules lock first, three referees must quote the source, and every verdict is a receipt on Solana.' };

export default function HowItWorks() {
  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main>
        <PageHero eyebrow="How it works" title={<>From question to verdict, <span className="text-muted">with nothing hidden.</span></>}
          sub="Anyone can ask a yes or no question. The rules lock before betting, the referees read the named pages at the deadline, and the result comes with a receipt you can check." />
        <section aria-label="A real market being settled" className="mx-auto max-w-[1240px] px-5 pb-10 sm:px-8">
          <div className="rounded-[28px] bg-well p-4 sm:p-8"><HeroCircuit /></div>
        </section>
        <HowSteps />
        <FairSection />
        <ProofSection />
        <Faq />
        <FinalCta href="/login" />
      </main>
      <SiteFooter />
    </div>
  );
}
