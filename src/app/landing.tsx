'use client';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { Lock, Scale, Quote, Gift, ArrowRight, CheckCircle2, Smartphone, Mic, Globe } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { LinkButton, ChanceBar } from '@/components/ui';
import { useSession } from '@/lib/client/session';
import { useApi, pct } from '@/lib/client/api';
import type { MarketList } from '@/lib/client/types';

const ease = [0.23, 1, 0.32, 1] as const;

function Hero() {
  const reduce = useReducedMotion();
  const { me } = useSession();
  return (
    <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-16">
      <div>
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3.5 py-1.5 text-[14px] font-medium text-ink-2">
          <span className="size-2 rounded-full bg-yes" aria-hidden />Live on the Solana test network
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.05, ease }}
          className="text-[44px] font-semibold leading-[1.02] tracking-[-0.04em] text-ink sm:text-[64px] lg:text-[76px]">
          Bet on anything.<br /><span className="bg-gradient-to-r from-[#3d6bf5] to-[#7aa0ff] bg-clip-text text-transparent">Trust the result.</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.12, ease }}
          className="mt-6 max-w-xl text-[18px] leading-relaxed text-muted sm:text-[20px]">
          Fair Call is a prediction market with a referee you can check. Rules are locked before anyone bets. Three AI referees must quote the source, word for word, before anyone gets paid.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2, ease }} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <LinkButton href={me ? '/markets' : '/login'} size="lg">{me ? 'Open the app' : 'Start with 100 practice dollars'}<ArrowRight className="size-5" aria-hidden /></LinkButton>
          <LinkButton href="/markets?status=settled" size="lg" variant="ghost">See a settled example</LinkButton>
        </motion.div>
        <p className="mt-5 text-[14px] text-muted">Google or email sign in. No wallet, no seed words, no fees.</p>
      </div>

      <div className="relative mx-auto h-[440px] w-full max-w-[460px] sm:h-[480px] lg:max-w-none" aria-hidden>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: reduce ? 0 : [0, -8, 0] }} transition={{ opacity: { duration: 0.6, delay: 0.15 }, y: reduce ? { duration: 0 } : { duration: 7, repeat: Infinity, ease: 'easeInOut' } }}
          className="card absolute right-0 top-0 z-10 w-[88%] p-6 shadow-[var(--shadow-lift)] sm:p-7">
          <div className="flex items-center justify-between"><span className="text-[13px] font-semibold text-muted">Weather</span><span className="inline-flex items-center gap-1 rounded-full bg-yes-soft px-2.5 py-1 text-[12px] font-semibold text-yes"><Lock className="size-3" />Rules locked</span></div>
          <p className="mt-2 text-[21px] font-semibold leading-snug tracking-[-0.01em]">Will it rain in Accra tomorrow?</p>
          <div className="mt-6 flex items-baseline gap-2"><span className="num text-[44px] font-semibold leading-none tracking-[-0.03em] text-yes">64%</span><span className="text-[14px] text-muted">chance of Yes</span></div>
          <ChanceBar bps={6400} className="mt-3" />
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <span className="grid h-12 place-items-center rounded-2xl bg-yes-soft text-[16px] font-semibold text-yes">Yes 64%</span>
            <span className="grid h-12 place-items-center rounded-2xl bg-no-soft text-[16px] font-semibold text-no">No 36%</span>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 30, rotate: -3 }} animate={{ opacity: 1, y: 0, rotate: -3 }} transition={{ duration: 0.8, delay: 0.35, ease }}
          className="card absolute bottom-10 left-0 z-20 w-[70%] p-5 shadow-[var(--shadow-lift)]">
          <div className="flex items-center justify-between"><p className="text-[13px] font-semibold">Referee B says Yes</p><span className="inline-flex items-center gap-1 rounded-full bg-yes-soft px-2 py-1 text-[11px] font-semibold text-yes"><CheckCircle2 className="size-3" />Quote found</span></div>
          <div className="mt-3 flex gap-2 rounded-xl bg-sky-50 p-3"><Quote className="size-4 shrink-0 text-faint" /><p className="text-[13px] italic leading-relaxed text-ink-2">Accra recorded 12 mm of rain on Saturday.</p></div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.55, ease }}
          className="glass absolute bottom-0 right-2 z-30 flex items-center gap-3 rounded-2xl border border-white px-4 py-3 shadow-[var(--shadow-lift)]">
          <span className="grid size-9 place-items-center rounded-xl bg-yes text-white"><Scale className="size-5" /></span>
          <div><p className="text-[13px] font-semibold">3 of 3 referees agree</p><p className="text-[12px] text-muted">Verdict written to Solana</p></div>
        </motion.div>
      </div>
    </section>
  );
}

const STEPS = [
  { icon: Lock, title: 'Lock fair rules', text: 'Type a question. The referee spots vague words, picks the sources, and locks the rules on Solana before the first bet.' },
  { icon: Gift, title: 'Call it', text: 'Bet Yes or No with practice dollars. The price moves as people bet, so it always shows the crowd’s best guess.' },
  { icon: Scale, title: 'Get a verdict with proof', text: 'At the deadline three referees read the sources. A vote counts only if its quote is really on the page. Winners collect.' },
];

function Steps() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24" aria-labelledby="how">
      <h2 id="how" className="max-w-2xl text-[32px] font-semibold leading-tight tracking-[-0.03em] sm:text-[44px]">The part every market gets wrong is who decides. We made it checkable.</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay: i * 0.08, ease }} className="card p-6 sm:p-7">
            <span className="num mb-6 flex items-center justify-between"><span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent"><Icon className="size-6" aria-hidden /></span><span className="text-[14px] font-semibold text-faint">0{i + 1}</span></span>
            <h3 className="text-[20px] font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="mt-2 text-[16px] leading-relaxed text-muted">{text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function LiveStrip() {
  const { data } = useApi<MarketList>('/api/markets?status=open&page=1');
  const rows = data?.rows.slice(0, 3) ?? [];
  if (!rows.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-5 pb-8 sm:px-8" aria-labelledby="live">
      <div className="mb-5 flex items-end justify-between"><h2 id="live" className="text-[24px] font-semibold tracking-[-0.02em]">Open right now</h2><Link href="/markets" className="text-[15px] font-semibold text-accent hover:underline">See all</Link></div>
      <div className="grid gap-4 md:grid-cols-3">
        {rows.map((m) => (
          <Link key={m.id} href={`/markets/${m.slug}`} className="card lift press p-5">
            <p className="text-[13px] font-semibold text-muted">{m.category}</p>
            <p className="mt-1 line-clamp-2 text-[17px] font-semibold leading-snug">{m.question}</p>
            <p className="num mt-4 text-[22px] font-semibold text-yes">{pct(m.price_yes_bps)}%<span className="ml-1.5 text-[13px] font-medium text-muted">Yes</span></p>
            <ChanceBar bps={m.price_yes_bps} className="mt-2" />
          </Link>
        ))}
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: Smartphone, title: 'One account, every device', text: 'Sign in with Pollar on your phone, pick up on your laptop. Your bets follow you.' },
  { icon: Mic, title: 'Ask out loud', text: 'Say your question and hear the verdict read back, with ElevenLabs voice.' },
  { icon: Globe, title: 'Sources read live', text: 'Firecrawl fetches the exact pages named in the rules, and fingerprints them.' },
  { icon: Quote, title: 'Quotes or it does not count', text: 'A referee that cannot quote the page is ignored. Disagreement goes to a person.' },
];

export function Landing() {
  const { me } = useSession();
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Fair Call home"><Logo /></Link>
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Site">
          <Link href="/markets" className="press hidden h-11 items-center rounded-full px-4 text-[15px] font-medium text-ink-2 hover:bg-white/70 sm:inline-flex">Markets</Link>
          <Link href="/proof" className="press hidden h-11 items-center rounded-full px-4 text-[15px] font-medium text-ink-2 hover:bg-white/70 sm:inline-flex">Proof</Link>
          <LinkButton href={me ? '/markets' : '/login'} size="sm" variant="dark">{me ? 'Open app' : 'Sign in'}</LinkButton>
        </nav>
      </header>
      <main>
        <Hero />
        <LiveStrip />
        <Steps />
        <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8" aria-label="Features">
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4 rounded-[24px] bg-white/60 p-6">
                <Icon className="mt-0.5 size-6 shrink-0 text-accent" aria-hidden />
                <div><h3 className="text-[17px] font-semibold">{title}</h3><p className="mt-1 text-[15px] leading-relaxed text-muted">{text}</p></div>
              </div>
            ))}
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <div className="relative overflow-hidden rounded-[32px] bg-ink px-6 py-14 text-center text-white sm:px-12">
            <div className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-[#3d6bf5]/40 blur-3xl" aria-hidden />
            <div className="pointer-events-none absolute -bottom-24 -right-10 size-72 rounded-full bg-[#7aa0ff]/30 blur-3xl" aria-hidden />
            <h2 className="relative text-[32px] font-semibold tracking-[-0.03em] sm:text-[44px]">Make your first call.</h2>
            <p className="relative mx-auto mt-3 max-w-md text-[17px] text-white/70">100 practice dollars, on us. Takes ten seconds.</p>
            <div className="relative mt-8 flex justify-center"><Link href={me ? '/markets' : '/login'} className="press inline-flex h-14 items-center gap-2 rounded-full bg-white px-7 text-[17px] font-semibold text-ink">Get started<ArrowRight className="size-5" aria-hidden /></Link></div>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-line px-5 py-8 text-[14px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>Fair Call. Play money only, on the Solana test network.</p>
        <p>Built with Solana, Pollar, Firecrawl, ElevenLabs and Groq.</p>
      </footer>
    </div>
  );
}
