'use client';
import Link from 'next/link';
import { motion } from 'motion/react';
import { useState } from 'react';
import { SideDrawer, MenuButton } from './SideDrawer';
import { Logo } from '@/components/Logo';
import * as I from '@/components/icons';
import { SITE } from '@/components/site/brands';
import { useSession } from '@/lib/client/session';
import { FooterGrainient, useLenis } from './Landing';
import { ease } from './shared';

/* /about copies Marcelo's "MDX" studio site: pale grey stage, a glowing orange particle orb, two-line title
   (heavy line + light line) bottom-left, dark pill CTA with an orange arrow, right-hand blurb with outline tags. */
const FACTS = [
  ['Where it runs', 'Solana devnet, with practice USDC. No real money moves. Not audited.'],
  ['Who decides', 'The source the rule names: the Pyth SOL/USD price on Solana, or the official page for Fed, CPI, FX and CS2 results.'],
  ['What you can check', 'The locked rule, the proof code of the page that decided it, the pool maths and every Solana receipt.'],
  ['Who builds it', 'Henry Sam Marfo, in Accra, Ghana.'],
];
function Orb() {
  return (
    <div className="relative mx-auto aspect-square w-[min(78vw,440px)]">
      <div className="mdx-orb absolute inset-0 animate-[orb_9s_ease-in-out_infinite]" />
      <div className="absolute inset-[6%] rounded-full opacity-80 [background-image:radial-gradient(rgb(255_255_255/.95)_0.8px,transparent_1.3px)] [background-size:9px_9px] [mask-image:radial-gradient(circle,#000_30%,transparent_68%)]" />
      <div className="absolute inset-x-[10%] -bottom-[12%] h-[12%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/.16),transparent)]" />
    </div>
  );
}
export function AboutPage() {
  const { me } = useSession(); useLenis(); const [menu, setMenu] = useState(false);
  return (
    <div className="ref ref-light r-mdx min-h-dvh bg-[#ebebeb] text-[#111]">
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center gap-4 px-5 sm:px-7">
        <Link href="/" aria-label="Ticket home"><Logo word="h-[17px]" /></Link>
        <span className="hidden h-4 w-px bg-black/30 sm:block" />
        <Link href="/how-it-works" className="hidden text-[13px] tracking-[.06em] text-black/70 hover:text-black sm:block">HOW IT WORKS</Link>
        <Link href={me ? '/now' : '/login'} className="ml-auto inline-flex items-center gap-1.5 text-[14px] tracking-[.04em] underline underline-offset-4">{me ? 'Open app' : 'Sign in'}<I.ArrowUpRight className="size-4 text-[#ff6a1a]" glow={false} /></Link>
        <MenuButton onClick={() => setMenu(true)} open={menu} />
      </header>
      <SideDrawer open={menu} onClose={() => setMenu(false)} />
      <main>
        <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-5 pb-10 pt-24 sm:px-7">
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,#f7f7f7,transparent_70%)]" />
          <div className="relative flex flex-1 items-center justify-center"><Orb /></div>
          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end [&>*]:min-w-0">
            <div>
              <h1 className="text-[clamp(34px,4.6vw,58px)] leading-[1.02] tracking-[-0.03em]"><span className="font-semibold">Tickets that settle.</span><br /><span className="font-light">Results you can check.</span></h1>
              <p className="mt-4 max-w-[520px] text-[16px] leading-[1.45] text-black/55">Built in Accra: yes or no tickets on rates, prices, FX and esports, where the rule and the result are on Solana for anyone to check.</p>
              <Link href={me ? '/now' : '/login'} className="mt-7 inline-flex h-12 items-center gap-3 rounded-full bg-[#111] px-6 text-[13px] font-medium tracking-[.12em] text-white shadow-[0_12px_30px_-10px_rgb(0_0_0/.5)]">Open the app<I.ArrowUpRight className="size-4 text-[#ff6a1a]" glow={false} /></Link>
            </div>
            <div className="lg:justify-self-end lg:max-w-[300px]">
              <p className="text-[16px] leading-[1.35]">Whether it is a Fed decision, a price or a match, <span className="text-black/45">the rule locks first, the named source decides, and you get a receipt.</span></p>
              <div className="mt-4 flex flex-wrap gap-1.5">{['SOLANA', 'PM-AMM', 'OPEN SOURCE', '+'].map((t) => <span key={t} className="rounded-full border border-black/60 px-3 py-1 text-[10.5px] tracking-[.06em]">{t}</span>)}</div>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-[1240px] px-5 py-24 sm:px-7">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.1fr_1fr] [&>*]:min-w-0">
            <div className="space-y-6 text-[clamp(20px,2vw,26px)] font-light leading-[1.35] tracking-[-0.01em]">
              <p><span className="font-semibold">We wanted tickets on the things people already watch,</span> like a Fed decision, the peso or a CS2 final, where you never wonder whether the result was fair.</p>
              <p className="text-black/55">So every ticket starts with a plain rule: what counts as Yes, what counts as No, which source decides. It locks on Solana before anyone stakes. If no result arrives in time, everyone is refunded.</p>
              <div className="flex flex-wrap gap-2 pt-2 text-[14px]">
                <a href={SITE.github} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-black/60 px-5 tracking-[.04em]">READ THE CODE<I.ArrowUpRight className="size-4 text-[#ff6a1a]" glow={false} /></a>
                <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-black/60 px-5 tracking-[.04em]">SOLANA PROGRAM<I.ArrowUpRight className="size-4 text-[#ff6a1a]" glow={false} /></a>
              </div>
            </div>
            <dl className="border-t border-black/15">
              {FACTS.map(([k, v], i) => (
                <motion.div key={k} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: .45, delay: i * .06, ease }} className="grid grid-cols-[110px_1fr] gap-4 border-b border-black/15 py-5 sm:grid-cols-[160px_1fr]">
                  <dt className="text-[11px] tracking-[.12em] text-black/50">{k.toUpperCase()}</dt><dd className="text-[16px] leading-[1.5]">{v}</dd>
                </motion.div>
              ))}
            </dl>
          </div>
        </section>
      </main>
      <FooterGrainient />
    </div>
  );
}
