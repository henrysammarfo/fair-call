'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from 'motion/react';
import { TideNav } from '@/components/v10/TideNav';
import { SiteFooter } from './Footer';
import { useApi, money } from '@/lib/client/api';
import { useNow } from '@/components/ui';
import { useSession } from '@/lib/client/session';
import type { Ticket } from '@/lib/client/types';
import { people } from '@/lib/client/types';
import { CatChip, RiskNote, Split, closesWords, yesPct } from '@/components/ticket/parts';
import { LogoMark } from '@/components/Logo';
import { SITE } from '@/components/site/brands';

const ease = [0.23, 1, 0.32, 1] as const;

/** Hero stack: three real open tickets fanned in 3D. They straighten as you scroll (Anuar "ticket issued" card + Polymarket card grid). */
function StubStack({ tickets }: { tickets: Ticket[] }) {
  const ref = useRef<HTMLDivElement>(null); const reduce = useReducedMotion(); const now = useNow(30000);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const tilt = useTransform(scrollYProgress, [0.2, 0.6], reduce ? [0, 0] : [18, 0]);
  const spread = useTransform(scrollYProgress, [0.2, 0.6], reduce ? [1, 1] : [1.05, 0.8]);
  const show = tickets.slice(0, 3);
  return (
    <div ref={ref} className="relative mx-auto h-[330px] w-full max-w-[420px] [perspective:1100px] sm:h-[380px]" aria-label="Tickets open right now">
      {show.length ? show.map((t, i) => <Stub key={t.slug} t={t} i={i} tilt={tilt} spread={spread} now={now} />) : <div className="skeleton absolute inset-x-0 top-1/2 h-[176px] -translate-y-1/2 rounded-[24px]" />}
    </div>
  );
}
function Stub({ t, i, tilt, spread, now }: { t: Ticket; i: number; tilt: MotionValue<number>; spread: MotionValue<number>; now: number }) {
  const y = useTransform(spread, (s) => (i - 1) * 84 * s);
  return (
        <motion.div style={{ rotateX: tilt, y, rotateZ: (i - 1) * -3, zIndex: 3 - Math.abs(i - 1) }}
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 + i * 0.1, duration: 0.7, ease }}
          className="absolute inset-x-0 top-1/2 -mt-[88px] [transform-style:preserve-3d]">
          <Link href={`/now/${t.slug}`} className="stub block rounded-[24px] bg-solid p-5 shadow-[var(--shadow-lift)] [--perf:58px] [background-image:radial-gradient(120%_90%_at_0%_0%,rgb(143_180_255/.14),transparent_60%)]">
            <div className="flex items-center gap-2.5"><CatChip category={t.category} /><p className="truncate font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{t.category} · {closesWords(t.closesAt, now)}</p></div>
            <p className="mt-3 line-clamp-1 text-[17px] font-semibold">{t.title}</p>
            <div className="mt-3 flex items-center gap-3"><span className="num text-[22px] font-semibold text-yes">{yesPct(t)}%</span><Split bps={t.yesBps} /></div>
            <div className="perf my-3.5" aria-hidden />
            <div className="flex justify-between font-mono text-[11.5px] text-muted"><span>ADMIT ONE</span><span className="num">${money(t.pot)} POT · {people(t)} IN</span></div>
          </Link>
        </motion.div>
  );
}

export function Home() {
  const { me } = useSession();
  const { data } = useApi<{ tickets: Ticket[] }>('/api/tickets', { refreshMs: 30000 });
  const open = (data?.tickets ?? []).filter((t) => t.status === 'open' && +new Date(t.closesAt) > Date.now()).sort((a, b) => Number(b.featured) - Number(a.featured));
  const start = me ? '/now' : '/login';
  return (
    <div className="min-h-dvh bg-page">
      <TideNav />
      <main>
        <section className="relative overflow-hidden px-5 pb-16 pt-28 sm:px-8 sm:pt-36">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_10%,rgb(143_180_255/.16),transparent_70%),radial-gradient(50%_45%_at_90%_30%,rgb(74_222_128/.10),transparent_70%)]" />
          <div className="relative mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="inline-flex items-center gap-2 rounded-full bg-raised px-3 py-1.5 font-mono text-[11.5px] uppercase tracking-[0.14em] text-ink-2 hairline"><span className="size-1.5 rounded-full bg-lit shadow-[0_0_8px_var(--lit)]" />Live on Solana devnet</motion.p>
              <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05, duration: 0.6, ease }} className="display mt-5 text-[clamp(44px,7.4vw,86px)] font-semibold leading-[0.96] tracking-[-0.055em]">Pick a side on<br />what happens next.</motion.h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.6, ease }} className="mt-6 max-w-[520px] text-[17px] leading-[1.55] text-ink-2">
                Most prediction apps let you bet on a question, then argue about the answer later. Ticket only lists questions with a public source and locks the rule on chain before the first stake, so the result is never up for debate.</motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6, ease }} className="mt-8 flex flex-wrap gap-3">
                <Link href={start} className="press inline-flex h-[52px] items-center rounded-full bg-ink px-6 text-[16px] font-semibold text-page">{me ? 'Open Ticket' : 'Get $25 test money'}</Link>
                <Link href="/now" className="press inline-flex h-[52px] items-center rounded-full bg-raised px-6 text-[16px] font-semibold hairline">See what is open</Link>
              </motion.div>
              <p className="mt-5 text-[13px] text-muted">Four taps to a ticket. No wallet needed, or bring Solflare.</p>
            </div>
            <StubStack tickets={open} />
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8">
          <h2 className="display text-[32px] font-semibold tracking-[-0.04em] sm:text-[42px]">Three ways a ticket settles</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ['Price', 'SOL above a set price at a set minute. Anyone can settle it from the Pyth price account the rule names. The price must be published within 3 minutes after the end, or the ticket voids and refunds.', 'TrendingUp'],
              ['Official print', 'Fed decisions, US CPI, the Argentine peso and the Turkish lira, read from the Federal Reserve, BLS, BCRA and TCMB. The page address, the number and a sha256 of the page go on chain with the result.', 'Prints'],
              ['Combo', 'Two open tickets joined: pays only if both hit. It settles from the two legs on chain. If either leg is voided, the combo refunds everyone.', 'Combo'],
            ].map(([h, p, c], i) => (
              <motion.div key={h} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: i * 0.08, duration: 0.5, ease }} className="rounded-[24px] bg-card p-6 hairline">
                <CatChip category={c === 'TrendingUp' ? 'Crypto' : c} /><h3 className="mt-4 text-[20px] font-semibold">{h}</h3><p className="mt-2 text-[15px] leading-[1.6] text-ink-2">{p}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8">
          <div className="grid items-center gap-8 rounded-[32px] bg-card p-6 hairline sm:p-10 md:grid-cols-[auto_1fr]">
            <LogoMark className="size-20" />
            <div><h2 className="display text-[28px] font-semibold tracking-[-0.035em] sm:text-[36px]">Your stake is held by a program, not by us</h2>
              <p className="mt-3 max-w-[720px] text-[15.5px] leading-[1.6] text-ink-2">Every ticket is a pm-AMM bet vault on Solana. The vault only answers to the ticket_oracle program, which only writes a result the locked rule allows. Winners split the pot by stake. Staking is free: pm-AMM&apos;s 2% fee applies only to outside traders on the pool, and half of it flows back into the pot.</p>
              <div className="mt-5 flex flex-wrap gap-2 font-mono text-[12px]">
                <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="press rounded-full bg-well px-3 py-2 text-ink-2 underline-offset-4 hover:underline">ticket_oracle {SITE.program.slice(0, 4)}…{SITE.program.slice(-4)}</a>
                <a href={`https://explorer.solana.com/address/${SITE.pmAmm}?cluster=devnet`} target="_blank" rel="noreferrer" className="press rounded-full bg-well px-3 py-2 text-ink-2 underline-offset-4 hover:underline">pm-AMM {SITE.pmAmm.slice(0, 4)}…{SITE.pmAmm.slice(-4)}</a>
              </div></div>
          </div>
          <RiskNote className="mt-6" />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
