'use client';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Lock, Scale, Quote, ArrowRight, CheckCircle2, Volume2, Undo2, FileSearch } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { LinkButton, useNow } from '@/components/ui';
import { MarketCard, MarketCardSkeleton } from '@/components/MarketCard';
import { Ticker } from '@/components/Ticker';
import { ThemeToggle } from '@/components/ThemeToggle';
import { CatTile } from '@/components/Brand';
import { useSession } from '@/lib/client/session';
import { useApi } from '@/lib/client/api';
import type { MarketList } from '@/lib/client/types';

const ease = [0.23, 1, 0.32, 1] as const;

export function HeroVisual() {
  return (
    <div className="relative mx-auto h-[420px] w-full max-w-[520px] sm:h-[460px]" aria-hidden>
      <div className="absolute inset-x-10 top-10 h-72 rounded-full bg-accent/25 blur-[80px]" />
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15, ease }}
        className="card card-glow absolute right-0 top-0 z-10 w-[90%] p-5 shadow-[var(--shadow-lift)]">
        <div className="flex items-start gap-3">
          <CatTile category="Weather" size={44} />
          <p className="flex-1 text-[16px] font-semibold leading-snug">Will it rain in Accra on Sunday?</p>
          <span className="inline-flex items-center gap-1 rounded-full bg-yes-soft px-2 py-1 text-[11px] font-semibold text-yes"><Lock className="size-3" />Locked</span>
        </div>
        <svg viewBox="0 0 300 80" className="mt-4 h-20 w-full" preserveAspectRatio="none">
          <defs><linearGradient id="hv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--c-accent)" stopOpacity=".3" /><stop offset="1" stopColor="var(--c-accent)" stopOpacity="0" /></linearGradient></defs>
          <path d="M0 60 H40 V52 H85 V56 H120 V40 H160 V44 H200 V30 H240 V26 H300 V80 H0Z" fill="url(#hv)" />
          <motion.path d="M0 60 H40 V52 H85 V56 H120 V40 H160 V44 H200 V30 H240 V26 H300" fill="none" stroke="var(--c-accent)" strokeWidth="2" vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 0.4, ease }} />
        </svg>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <span className="flex h-11 items-center justify-between rounded-xl bg-yes-soft px-3.5 text-[14px] font-semibold text-yes">Yes<span className="num">68%</span></span>
          <span className="flex h-11 items-center justify-between rounded-xl bg-no-soft px-3.5 text-[14px] font-semibold text-no">No<span className="num">32%</span></span>
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 24, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: -3 }} transition={{ duration: 0.8, delay: 0.45, ease }}
        className="card absolute bottom-16 left-0 z-20 w-[72%] p-4 shadow-[var(--shadow-lift)]">
        <div className="flex items-center justify-between"><p className="text-[13px] font-semibold">Referee B says Yes</p><span className="inline-flex items-center gap-1 rounded-full bg-yes-soft px-2 py-0.5 text-[11px] font-semibold text-yes"><CheckCircle2 className="size-3" />Quote found</span></div>
        <div className="mt-2.5 flex gap-2 rounded-xl bg-well p-3"><Quote className="size-4 shrink-0 text-faint" /><p className="text-[13px] italic leading-relaxed text-ink-2">Accra recorded 12 mm of rain on Sunday.</p></div>
      </motion.div>
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.75, ease }}
        className="glass absolute bottom-0 right-4 z-30 flex items-center gap-3 rounded-2xl border border-line px-4 py-3 shadow-[var(--shadow-lift)]">
        <span className="grid size-9 place-items-center rounded-xl bg-yes text-on-accent"><Scale className="size-5" /></span>
        <div><p className="text-[13px] font-semibold">3 of 3 referees agree</p><p className="text-[12px] text-muted">Verdict written to Solana</p></div>
      </motion.div>
    </div>
  );
}

const STEPS = [
  { icon: Lock, title: 'Rules locked first', text: 'Type a question. The referee spots vague words, picks the source pages, and writes a fingerprint of the rules to Solana before anyone bets.' },
  { icon: FileSearch, title: 'Quotes or it does not count', text: 'At the deadline, Firecrawl reads the named pages. Three AI referees answer on their own, and a vote counts only if its quote is really on the page.' },
  { icon: Undo2, title: 'Unclear means refund', text: 'If the referees disagree or the sources say nothing, nobody wins on a guess. Everyone gets their money back, and the reason is on the record.' },
];

export function Landing() {
  const { me } = useSession();
  const now = useNow(15000);
  const open = useApi<MarketList>('/api/markets?status=open&page=1');
  const settled = useApi<MarketList>('/api/markets?status=settled&page=1');
  const start = me ? '/markets' : '/login';
  return (
    <div className="min-h-dvh">
      <header className="glass sticky top-0 z-40 border-b border-line">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-2 px-5 sm:px-8">
          <Link href="/" aria-label="Fair Call home"><Logo /></Link>
          <nav className="ml-auto flex items-center gap-1" aria-label="Site">
            <Link href="/markets" className="press hidden h-10 items-center rounded-full px-4 text-[14.5px] font-medium text-muted hover:text-ink sm:inline-flex">Markets</Link>
            <Link href="/proof" className="press hidden h-10 items-center rounded-full px-4 text-[14.5px] font-medium text-muted hover:text-ink sm:inline-flex">Proof</Link>
            <ThemeToggle />
            <LinkButton href={start} size="sm">{me ? 'Open app' : 'Sign in'}</LinkButton>
          </nav>
        </div>
        <Ticker />
      </header>

      <main>
        <section className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-5 pb-12 pt-10 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pb-20 lg:pt-20">
          <div>
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}
              className="mb-6 inline-flex items-center gap-2 rounded-full bg-raised px-3.5 py-1.5 text-[13px] font-medium text-ink-2 hairline">
              <span className="live-dot" aria-hidden />Live on Solana devnet · practice money only
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05, ease }}
              className="display text-[46px] font-semibold leading-[0.98] sm:text-[68px] lg:text-[82px]">
              Bet on anything.<br />
              <span className="bg-[linear-gradient(100deg,var(--c-accent-ink),var(--c-accent)_45%,var(--c-yes))] bg-clip-text text-transparent">Check who decided.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12, ease }}
              className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted sm:text-[19px]">
              Prediction markets where the result comes with proof. Rules are locked before the first bet, three AI referees must quote the source word for word, and every verdict is a receipt on Solana.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <LinkButton href={start} size="lg">{me ? 'Open the app' : 'Start with 100 practice dollars'}<ArrowRight className="size-5" aria-hidden /></LinkButton>
              <LinkButton href="/markets?status=settled" size="lg" variant="ghost">See a settled market</LinkButton>
            </motion.div>
            <p className="mt-5 text-[13.5px] text-muted">Google or email sign in. No wallet, no seed words, no fees.</p>
          </div>
          <HeroVisual />
        </section>

        <section className="mx-auto max-w-[1240px] px-5 pb-16 sm:px-8" aria-labelledby="live">
          <div className="mb-5 flex items-end justify-between"><h2 id="live" className="display flex items-center gap-2.5 text-[26px] font-semibold"><span className="live-dot" aria-hidden />Open right now</h2><Link href="/markets" className="text-[14.5px] font-semibold text-accent hover:underline">All markets</Link></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {open.data ? [...open.data.rows.slice(0, 3), ...(settled.data?.rows.slice(0, 1) ?? [])].map((m, i) => <MarketCard key={m.id} m={m} now={now} i={i} />)
              : [0, 1, 2, 3].map((i) => <MarketCardSkeleton key={i} />)}
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8" aria-labelledby="how">
          <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-accent">How it stays fair</p>
          <h2 id="how" className="display max-w-3xl text-[32px] font-semibold leading-[1.05] sm:text-[48px]">The hard part of a market is who decides. We made that part checkable.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: i * 0.08, ease }} className="card p-6 sm:p-7">
                <div className="mb-8 flex items-center justify-between"><span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent hairline"><Icon className="size-6" aria-hidden /></span><span className="num text-[13px] font-semibold text-faint">0{i + 1}</span></div>
                <h3 className="text-[19px] font-semibold">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 pb-16 sm:px-8" aria-label="What each partner does">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ['Solana', 'Holds the bets, the locked rules and every verdict receipt.'],
              ['Pollar', 'Google or email sign in, a wallet for you, and no fees to pay.'],
              ['Firecrawl', 'Reads the exact source pages the rules name, at the deadline.'],
              ['ElevenLabs', 'Speak your question, and hear the verdict and its reason read back.'],
              ['Supabase', 'Accounts, sessions, live odds, and saved copies of every page read.'],
            ].map(([n, t]) => (
              <div key={n} className="rounded-[20px] bg-card/60 p-5 hairline"><p className="text-[15px] font-semibold">{n}</p><p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{t}</p></div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 pb-20 sm:px-8">
          <div className="card card-glow relative overflow-hidden px-6 py-14 text-center sm:px-12">
            <div className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-accent/25 blur-[90px]" aria-hidden />
            <div className="pointer-events-none absolute -bottom-24 -right-16 size-80 rounded-full bg-yes/15 blur-[90px]" aria-hidden />
            <Volume2 className="relative mx-auto mb-4 size-7 text-accent" aria-hidden />
            <h2 className="display relative text-[32px] font-semibold sm:text-[48px]">Make your first call.</h2>
            <p className="relative mx-auto mt-3 max-w-md text-[16px] text-muted">100 practice dollars on us. It takes ten seconds.</p>
            <div className="relative mt-8 flex justify-center"><LinkButton href={start} size="lg">Get started<ArrowRight className="size-5" aria-hidden /></LinkButton></div>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-[1240px] flex-col gap-2 border-t border-line px-5 py-8 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>Fair Call. Practice money only, on Solana devnet. Built in Accra.</p>
        <p>Open source</p>
      </footer>
    </div>
  );
}
