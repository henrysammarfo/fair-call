'use client';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight } from '@/components/icons';
import { HeroCircuit } from '@/components/circuit/HeroCircuit';
import { LinkButton, useNow } from '@/components/ui';
import { MarketCard, MarketCardSkeleton } from '@/components/MarketCard';
import { Ticker } from '@/components/Ticker';
import { useSession } from '@/lib/client/session';
import { useApi } from '@/lib/client/api';
import type { MarketList } from '@/lib/client/types';
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import { HowSteps } from '@/components/site/HowSteps';
import { ProofSection, FairSection, BuiltOn, Faq, FinalCta } from '@/components/site/sections';

const ease = [0.23, 1, 0.32, 1] as const;

export function Landing() {
  const { me } = useSession();
  const now = useNow(15000);
  const open = useApi<MarketList>('/api/markets?status=open&page=1');
  const settled = useApi<MarketList>('/api/markets?status=settled&page=1');
  const start = me ? '/markets' : '/login';
  return (
    <div className="min-h-dvh">
      <SiteHeader />

      <main>
        <section className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-12 pt-10 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:pb-20 lg:pt-16">
          <div>
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}
              className="eyebrow mb-6 inline-flex items-center gap-2.5">
              <span className="live-dot" aria-hidden />Live on Solana devnet · 3 referees · 0 fees
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05, ease }}
              className="display text-[clamp(44px,1rem+3.8vw,72px)] font-semibold">
              Bet on anything.<br />
              <span className="text-muted">Every call comes with proof.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12, ease }}
              className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted sm:text-[19px]">
              Rules lock before the first bet. Three AI referees must quote the source. Every verdict is a receipt on Solana.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <LinkButton href={start} size="lg">{me ? 'Open the app' : 'Start with 100 test USDC'}<ArrowRight className="size-5" aria-hidden /></LinkButton>
              <LinkButton href="#circuit" size="lg" variant="ghost">Watch a market settle</LinkButton>
            </motion.div>
            <p className="mt-5 font-mono text-[12px] text-muted">Google or email sign in. No wallet, no seed words.</p>
          </div>
          <HeroCircuit className="min-w-0" />
        </section>

        <Ticker />

        <section className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8" aria-labelledby="live">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="eyebrow mb-3">Live markets</p><h2 id="live" className="display flex items-center gap-3 text-[30px] font-semibold sm:text-[40px]"><span className="live-dot" aria-hidden />Open right now</h2></div>
            <Link href="/markets" className="inline-flex shrink-0 items-center gap-1 text-[15px] font-semibold text-ink hover:underline">All markets<ArrowRight className="size-4" aria-hidden /></Link>
          </div>
          <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 [&>*]:w-[82%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-auto">
            {open.data ? [...open.data.rows.slice(0, 3), ...(settled.data?.rows.slice(0, 1) ?? [])].map((m, i) => <MarketCard key={m.id} m={m} now={now} i={i} />)
              : [0, 1, 2, 3].map((i) => <MarketCardSkeleton key={i} />)}
          </div>
        </section>

        <HowSteps />
        <ProofSection />
        <FairSection />
        <BuiltOn />
        <Faq />
        <FinalCta href={start} />
      </main>
      <SiteFooter />
    </div>
  );
}
