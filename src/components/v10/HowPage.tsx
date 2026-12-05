'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import * as I from '@/components/icons';
import { IconTile } from '@/components/icons';
import { LogoMark } from '@/components/Logo';
import { useSession } from '@/lib/client/session';
import { TideNav } from './TideNav';
import { FooterGrainient, useLenis } from './Landing';
import { ease } from './shared';

/* /how-it-works (Fair Call's page, Ticket copy) copies Jaimin's "appllama": black field of floating tilted tiles, a hero emblem in a glass dish,
   cream accent word + cream pill; then the "screen by screen" index with search, counted chips and a row view. */
const FLOAT: { x: string; y: string; r: number; w: number; c: string; i: typeof I.Lock; light?: boolean }[] = [
  { x: '6%', y: '14%', r: -18, w: 92, c: 'linear-gradient(160deg,#26262b,#101013)', i: I.Lock },
  { x: '28%', y: '8%', r: 12, w: 70, c: 'linear-gradient(160deg,#3a2414,#140b05)', i: I.Receipt },
  { x: '78%', y: '10%', r: -14, w: 84, c: 'linear-gradient(160deg,#0f3a26,#06150e)', i: I.ShieldCheck },
  { x: '90%', y: '30%', r: 16, w: 96, c: 'linear-gradient(160deg,#f1ece4,#d8d2c8)', i: I.Scale, light: true },
  { x: '3%', y: '48%', r: 8, w: 80, c: 'linear-gradient(160deg,#ecebe6,#c9c7c0)', i: I.Mic, light: true },
  { x: '84%', y: '58%', r: -10, w: 72, c: 'linear-gradient(160deg,#1b2350,#0a0d22)', i: I.Globe },
  { x: '12%', y: '76%', r: 20, w: 74, c: 'linear-gradient(160deg,#26262b,#101013)', i: I.Ticket },
  { x: '70%', y: '82%', r: 14, w: 88, c: 'linear-gradient(160deg,#2b1640,#0e0718)', i: I.Gavel },
  { x: '40%', y: '86%', r: -8, w: 60, c: 'linear-gradient(160deg,#26262b,#101013)', i: I.Fingerprint },
];
const STEPS = [
  { k: 'Pick', who: 'You', I: I.LayoutGrid, t: 'Pick a ticket: Fed, CPI, FX, SOL price or a CS2 match.', b: 'Every ticket shows its full rule, the page or price feed that decides it, when staking closes, and when it refunds if there is no result.' },
  { k: 'Lock', who: 'Ticket', I: I.Lock, t: 'The rule is locked on Solana before anyone stakes.', b: 'A fingerprint of the full rule is written to the ticket_oracle program when the ticket opens. Nobody can change it after that, including us.' },
  { k: 'Stake', who: 'You', I: I.Ticket, t: 'Back Yes or No with test USDC.', b: 'Each pool opens with a $1 house seed on each side. You see what you could win before you confirm. No extra fees. Sign in with Google, email or Solflare.' },
  { k: 'Read', who: 'Ticket', I: I.Globe, t: 'When the result is out, the source is read.', b: 'SOL tickets read the Pyth SOL/USD price on Solana. Fed, CPI, FX and CS2 tickets are read from the official page named in the rule, and a fingerprint of that page goes on chain with the result.' },
  { k: 'Settle', who: 'Solana', I: I.ShieldCheck, t: 'Winners split the whole pool.', b: 'Each winner gets the pool times their stake, divided by everything staked on the winning side. If no result arrives by the refund time, every stake comes back.' },
  { k: 'Receipt', who: 'Solana', I: I.Receipt, t: 'Every step leaves a receipt.', b: 'The rule lock, each stake, the result and each payout has a Solana devnet transaction you can open and check.' },
];
export function HowPage() {
  const { me } = useSession(); const start = me ? '/now' : '/login';
  const [f, setF] = useState<'All' | 'You' | 'Ticket' | 'Solana'>('All'); const [q, setQ] = useState('');
  useLenis();
  const rows = STEPS.filter((s) => (f === 'All' || s.who === f) && (!q || (s.t + s.b + s.k).toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="ref ref-dark r-app min-h-dvh bg-[#161616] text-white">
      <TideNav />
      <main>
        <section className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-16 pt-28 text-center">
          {FLOAT.map(({ x, y, r, w, c, i: Ic, light }, k) => (
            <motion.div key={k} className={clsx('ap-tile absolute grid place-items-center opacity-30 sm:opacity-90', k > 5 && 'hidden sm:grid')} style={{ left: x, top: y, width: w, height: w * .78, background: c, rotate: r, color: light ? '#17120d' : '#f4f4f5' }}
              animate={{ y: [0, -10, 0] }} transition={{ duration: 6 + k * .7, repeat: Infinity, ease: 'easeInOut' }}><Ic className="size-6" /></motion.div>
          ))}
          <div className="relative">
            <div className="mx-auto mb-8 grid w-[150px] place-items-center">
              <LogoMark className="relative z-10 size-16 drop-shadow-[0_10px_30px_rgb(74_222_128/.35)]" />
              <span className="ap-pedestal -mt-5 h-8 w-[150px] rounded-[50%] bg-[radial-gradient(closest-side,#3a3a40,#16161a)] shadow-[inset_0_2px_0_rgb(255_255_255/.12),0_14px_30px_-6px_#000]" />
            </div>
            <h1 className="text-[clamp(44px,7.4vw,92px)] font-medium leading-[1] tracking-[-0.04em]">From a ticket to<br />a payout you can <span className="text-[#f1dcc4]">check.</span></h1>
            <p className="mx-auto mt-6 max-w-[520px] text-[17px] leading-[1.55] text-[#b4b4bc]">The rule locks before anyone stakes. The result comes from the source the rule names. Every step comes with a Solana receipt.</p>
            <div className="mt-8 flex justify-center gap-3"><Link href={start} className="inline-flex h-12 items-center rounded-full bg-[#f1dcc4] px-6 text-[15px] font-semibold text-[#1a140e] shadow-[0_10px_30px_-10px_#f1dcc4]">Start free</Link><Link href="/now" className="inline-flex h-12 items-center rounded-full bg-white/10 px-6 text-[15px] font-medium ring-1 ring-white/15 backdrop-blur">See open tickets</Link></div>
          </div>
        </section>

        <section aria-labelledby="idx-h" className="mx-auto max-w-[1240px] px-5 pb-24">
          <h2 id="idx-h" className="text-[clamp(34px,4.4vw,48px)] font-medium leading-[1.08] tracking-[-0.03em]">The whole ticket,<br />step by step.</h2>
          <div className="mt-10 border-t border-white/10 pt-8">
            <label className="flex h-12 max-w-[600px] items-center gap-3 rounded-full bg-[#1f1f22] px-4 ring-1 ring-white/10"><I.Search className="size-4 text-[#8a8a94]" glow={false} /><span className="sr-only">Search the steps</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder='Try "refund"' className="h-full flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#71717a]" /></label>
            <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5">
              {(['All', 'You', 'Ticket', 'Solana'] as const).map((c) => <button key={c} onClick={() => setF(c)} aria-pressed={f === c} className={clsx('inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[14.5px]', f === c ? 'bg-white text-black' : 'text-[#b4b4bc] hover:text-white')}>{c}<span className={clsx('text-[11.5px]', f === c ? 'text-black/50' : 'text-[#71717a]')}>{c === 'All' ? STEPS.length : STEPS.filter((s) => s.who === c).length}</span></button>)}
            </div>
            <p className="mt-6 border-t border-white/10 pt-4 text-[13px] text-[#71717a]">{rows.length} steps · row view</p>
            <ol className="mt-2">
              <AnimatePresence initial={false}>
                {rows.map((s) => (
                  <motion.li key={s.k} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25, ease }} className="grid grid-cols-[auto_1fr] gap-4 border-b border-white/[.07] py-6 sm:grid-cols-[56px_1fr_1.3fr] sm:gap-8">
                    <IconTile className="!size-12 !rounded-[14px]"><s.I /></IconTile>
                    <div><p className="font-mono text-[11px] uppercase tracking-[.1em] text-[#8a8a94]">{STEPS.indexOf(s) + 1} · {s.k} · {s.who}</p><h3 className="mt-1.5 text-[20px] font-medium leading-snug tracking-[-0.01em]">{s.t}</h3></div>
                    <p className="col-span-2 text-[15.5px] leading-[1.6] text-[#b4b4bc] sm:col-span-1">{s.b}</p>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
            {rows.length === 0 ? <p className="py-10 text-[#8a8a94]">No step matches that. Try “pool” or “refund”.</p> : null}
          </div>
        </section>
      </main>
      <FooterGrainient />
    </div>
  );
}
