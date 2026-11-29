'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { ArrowRight, ArrowUpRight, Plus } from '@/components/icons';
import clsx from 'clsx';
import { useApi } from '@/lib/client/api';
import { LinkButton, Skeleton } from '@/components/ui';
import { RollingNumber } from '@/components/motion';
import { TraceWaterfall, traceRows } from '@/components/TraceWaterfall';
import type { TraceStep } from '@/lib/client/types';
import { SolanaMark, PollarMark, FirecrawlMark, ElevenMark, SupabaseMark } from './brands';

const ease = [0.23, 1, 0.32, 1] as const;
type ProofRow = { summary: string | null; slug: string; question: string; outcome: string | null; status: string; sig: string | null; links: { resolve: string | null; memo: string | null; lock: string | null }; trace: TraceStep[] | null; finished_at: string | null };
type ProofData = { rows: ProofRow[]; stats: { markets: string; verdicts: string; locks: string } };
const tone = (o: string | null) => (o === 'yes' ? 'text-yes' : o === 'no' ? 'text-no' : 'text-warn');
const word = (o: string | null) => (o === 'yes' ? 'YES' : o === 'no' ? 'NO' : 'REFUND');

/** Proof: a real verdict's timing chart, drawn when it scrolls into view. */
export function ProofSection() {
  const { data } = useApi<ProofData>('/api/proof?page=1');
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '-120px' });
  const row = data?.rows.find((r) => Array.isArray(r.trace) && r.trace.length > 2 && r.outcome) ?? data?.rows[0] ?? null;
  const steps = row ? traceRows(row.trace) : [];
  const total = steps.length ? Math.max(...steps.map((s) => s.endMs)) / 1000 : 0;
  const link = row ? row.links.resolve ?? row.links.memo : null;
  return (
    <section id="proof" aria-labelledby="proof-h" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8">
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] [&>*]:min-w-0">
        <div className="lg:sticky lg:top-28">
          <p className="eyebrow mb-4">Proof, not promises</p>
          <h2 id="proof-h" className="display text-[34px] font-semibold sm:text-[48px]">Every verdict shows its work.</h2>
          <p className="mt-4 max-w-md text-[16.5px] leading-relaxed text-muted">This is a real market our referees settled. Each bar is a step that ran, with the time it took. A quote that was not on the page shows in red and does not count.</p>
          <dl className="mt-10 grid grid-cols-3 gap-4 [&>*]:min-w-0">
            {[["Verdicts", data?.stats.verdicts], ["Locked", data?.stats.locks], ['Seconds', data ? (total ? total.toFixed(1) : '·') : undefined]].map(([k, v]) => (
              <div key={k}>
                <dt className="eyebrow">{k}</dt>
                <dd className="num mt-1.5 text-[32px] font-semibold tracking-[-0.03em]">{v === undefined ? <Skeleton className="h-9 w-14" /> : k === 'Seconds' ? v : <RollingNumber value={Number(v)} />}</dd>
              </div>
            ))}
          </dl>
          <Link href="/proof" className="mt-10 inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink hover:underline">See every receipt<ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        <div ref={ref} className="rounded-[28px] bg-card p-5 shadow-[var(--shadow-lift)] sm:p-7">
          {row ? (
            <>
              <div className="flex items-start gap-4">
                <div className="min-w-0 flex-1">
                  <p className="eyebrow">Settled market</p>
                  <Link href={`/markets/${row.slug}`} className="mt-1.5 line-clamp-2 block text-[18px] font-semibold leading-snug tracking-[-0.01em] hover:underline">{row.question}</Link>
                </div>
                <p className={clsx('display shrink-0 text-[40px] font-semibold leading-none', tone(row.outcome))}>{word(row.outcome)}</p>
              </div>
              <div className="mt-7 min-h-[150px]">{seen && steps.length ? <TraceWaterfall steps={steps} /> : seen ? <p className="rounded-[16px] bg-well p-4 text-[14.5px] text-muted">{row.summary ?? 'This verdict was saved before we started timing each step.'}</p> : null}</div>
              {link && row.sig ? (
                <a href={link} target="_blank" rel="noreferrer" className="mt-6 flex items-center gap-3 rounded-[16px] bg-well p-3.5 hover:bg-raised">
                  <SolanaMark className="size-4 shrink-0" />
                  <span className="min-w-0 truncate font-mono text-[12.5px] text-muted">Receipt {row.sig.slice(0, 10)}…{row.sig.slice(-6)}</span>
                  <ArrowUpRight className="ml-auto size-4 shrink-0 text-muted" aria-hidden />
                </a>
              ) : null}
            </>
          ) : (
            <div aria-hidden><Skeleton className="h-4 w-28" /><Skeleton className="mt-3 h-6 w-4/5" /><div className="mt-8 space-y-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-5 w-full" />)}</div></div>
          )}
        </div>
      </div>
    </section>
  );
}

const FAIR = [
  { k: 'Rules locked on chain', body: 'Before the first bet, a fingerprint of the exact rules is written to Solana. Change one word and the fingerprint no longer matches, so nobody can move the goalposts.', proof: 'sha256 of the rules → Solana' },
  { k: 'Quotes are checked', body: 'Each referee must copy the sentence from the source page that backs its answer. We check that sentence against the saved page. No match, no vote.', proof: 'exact text match on the saved page' },
  { k: 'Unclear means refund', body: 'Two of three referees must agree, with real quotes. If they do not, or the pages say nothing, nobody wins on a guess and everyone gets their money back.', proof: '2 of 3 agree, or everyone is refunded' },
];
/** Why it is fair: three promises, each with the rule that enforces it. The divider draws in as it arrives. */
export function FairSection() {
  return (
    <section aria-labelledby="fair-h" className="bg-well">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
        <p className="eyebrow mb-4">Why it is fair</p>
        <h2 id="fair-h" className="display max-w-3xl text-[34px] font-semibold sm:text-[56px]">The hard part of a market is who decides. <span className="text-muted">We made that part checkable.</span></h2>
        <div className="mt-14">
          {FAIR.map((f, i) => (
            <div key={f.k} className="relative grid gap-3 py-8 md:grid-cols-[80px_1fr_1.2fr] md:gap-8">
              <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.9, delay: i * 0.08, ease }} className="absolute inset-x-0 top-0 h-px origin-left bg-line-2" aria-hidden />
              <p className="font-mono text-[13px] text-faint">0{i + 1}</p>
              <h3 className="text-[24px] font-semibold tracking-[-0.02em]">{f.k}</h3>
              <div><p className="text-[16px] leading-relaxed text-muted">{f.body}</p><p className="mt-3 font-mono text-[12px] uppercase tracking-[.06em] text-ink-2">{f.proof}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const BUILT = [
  { n: 'Solana', Mark: SolanaMark, t: 'Holds the bets, the locked rules and every verdict receipt.' },
  { n: 'Pollar', Mark: PollarMark, t: 'Sign in with Google or email. No seed words, no fees to pay.' },
  { n: 'Firecrawl', Mark: FirecrawlMark, t: 'Reads the exact source pages the rules name, at the deadline.' },
  { n: 'ElevenLabs', Mark: ElevenMark, t: 'Say your question, and hear the verdict read back.' },
  { n: 'Supabase', Mark: SupabaseMark, t: 'Accounts, sessions, live prices and saved copies of each page.' },
];
export function BuiltOn() {
  return (
    <section aria-labelledby="built-h" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8">
      <p id="built-h" className="eyebrow mb-8">Built on</p>
      <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
        {BUILT.map(({ n, Mark, t }) => (
          <li key={n}>
            <p className="flex items-center gap-2.5 text-[17px] font-semibold text-ink-2"><Mark className="size-5" />{n}</p>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{t}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const FAQ = [
  ['Is this real money?', 'No. You play with USDC (Circle devnet) on Solana devnet, a test network. Nothing you do here can cost you real money.'],
  ['Who decides the result?', 'Three AI referees, each working on its own. They read the web pages named in the rules and must quote the line that backs their answer. Two of three must agree.'],
  ['What if the answer is unclear?', 'Then nobody wins. If the referees disagree, or the pages do not say, everyone gets back what they put in, and the reason is saved with the verdict.'],
  ['Can the rules change after people bet?', 'No. A fingerprint of the rules goes on Solana before the first bet. Anyone can check that the rules used at the end are the same ones.'],
  ['Do I need a crypto wallet?', 'No. Sign in with Google or email through Pollar. We pay every network fee.'],
  ['How do I check a verdict myself?', 'Open the Proof page. Every verdict links to its Solana receipt, the quotes each referee gave, and how long each step took.'],
] as const;
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" aria-labelledby="faq-h" className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] [&>*]:min-w-0">
      <div><p className="eyebrow mb-4">Questions</p><h2 id="faq-h" className="display text-[34px] font-semibold sm:text-[48px]">Good to know.</h2></div>
      <ul className="divide-y divide-line border-y border-line">
        {FAQ.map(([q, a], i) => (
          <li key={q}>
            <h3>
              <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} aria-controls={`faq-${i}`} className="flex min-h-16 w-full items-center gap-4 py-4 text-left text-[17px] font-semibold">
                {q}
                <motion.span animate={{ rotate: open === i ? 45 : 0 }} transition={{ type: 'spring', visualDuration: 0.3, bounce: 0.2 }} className="ml-auto grid size-8 shrink-0 place-items-center rounded-full bg-raised text-muted" aria-hidden><Plus className="size-4" /></motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open === i ? (
                <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease }} className="overflow-hidden">
                  <p className="max-w-xl pb-5 pr-12 text-[15.5px] leading-relaxed text-muted">{a}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FinalCta({ href }: { href: string }) {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-24 sm:px-8">
      <div className="grain relative overflow-hidden rounded-[32px] bg-well px-6 py-20 text-center sm:px-12 sm:py-28">
        <p className="eyebrow mb-5">2 USDC (Circle devnet) · 0 fees</p>
        <h2 className="display text-[44px] font-semibold sm:text-[80px]">Make your first call.</h2>
        <p className="mx-auto mt-4 max-w-md text-[17px] text-muted">Sign in with Google or email. It takes ten seconds.</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton href={href} size="lg">Start with 2 free USDC<ArrowRight className="size-5" aria-hidden /></LinkButton>
          <LinkButton href="/markets" size="lg" variant="ghost">Browse markets</LinkButton>
        </div>
      </div>
    </section>
  );
}
