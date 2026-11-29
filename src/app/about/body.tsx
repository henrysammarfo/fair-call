'use client';
import { motion } from 'motion/react';
import { ArrowUpRight } from '@/components/icons';
import { SITE } from '@/components/site/brands';

const ease = [0.23, 1, 0.32, 1] as const;
const FACTS = [
  ['Where it runs', 'Solana devnet, with USDC (Circle devnet). No real money moves yet.'],
  ['Who decides', 'Three AI referees, each answering on its own. Two must agree, with quotes found on the page.'],
  ['What you can check', 'The locked rules, every quote, the saved pages, the timing of each step and the Solana receipt.'],
  ['Who builds it', 'Henry Sam Marfo, in Accra, Ghana.'],
];

export function AboutBody() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-5 text-[17px] leading-relaxed text-ink-2">
          <p>We wanted a market where you could bet on everyday things, like the weather in Accra or a football score, and never have to wonder whether the result was fair.</p>
          <p>So every market starts with plain rules: what counts as Yes, what counts as No, and which web pages decide. Those rules are locked on Solana before anyone bets. At the deadline, the referees read those pages and must quote them. If they cannot agree, everyone gets a refund.</p>
          <p>The code is open, and every verdict links to its proof, so you do not have to take our word for any of it.</p>
          <div className="flex flex-wrap gap-2 pt-3">
            <a href={SITE.github} target="_blank" rel="noreferrer" className="press inline-flex h-11 items-center gap-1.5 rounded-full bg-raised px-4 text-[15px] font-medium">Read the code<ArrowUpRight className="size-4" aria-hidden /></a>
            <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="press inline-flex h-11 items-center gap-1.5 rounded-full bg-raised px-4 text-[15px] font-medium">Our Solana program<ArrowUpRight className="size-4" aria-hidden /></a>
          </div>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          {FACTS.map(([k, v], i) => (
            <motion.div key={k} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.45, delay: i * 0.06, ease }} className="py-5">
              <dt className="eyebrow">{k}</dt><dd className="mt-1.5 text-[16px] leading-relaxed">{v}</dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
