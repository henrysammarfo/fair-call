'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import clsx from 'clsx';
import { timeLeft, money } from '@/lib/client/api';
import { useMarkets } from '@/lib/client/markets';
import { useNow } from '@/components/ui';
import { useSession } from '@/lib/client/session';
import type { Market } from '@/lib/client/types';
import * as I from '@/components/icons';
import { IconTile } from '@/components/icons';
import { TideNav } from './TideNav';
import { SolanaMark, PollarMark, NeonMark, VercelMark, SolflareMark, GithubMark, XMark, SITE } from '@/components/site/brands';
import { Logo, LogoMark } from '@/components/Logo';
import { art, chance, ease, word } from './shared';
import { MarketTicket, MarketTicketSkeleton } from './MarketTicket';
import { TitleText } from '@/lib/client/titleDisplay';
const Shader = dynamic(() => import('./TideShader'), { ssr: false, loading: () => <div className="t-still" aria-hidden /> });

/* ================= 1. HERO — Himanshu "Scrolltide" (Henry's pick C, unchanged) ================= */
export function TideHero({ start }: { start: string }) {
  return (
    <section className="on-art relative flex min-h-[100svh] flex-col items-center overflow-hidden bg-[#050507] px-4 pb-10 pt-[104px] text-center text-white sm:px-5 sm:pt-36">
      <Shader />
      <div className="relative z-10 flex flex-col items-center">
        <span className="t-eyebrow mb-5 sm:mb-7"><i className="t-dot" />Rules locked · 0 fees · on Solana</span>
        <h1 className="t-disp text-[44px] sm:text-[clamp(50px,9.2vw,148px)]">Pick a side on<br />what happens<br /><span className="text-[#4ade80]" style={{ textShadow: '0 0 60px rgb(74 222 128 / .55)' }}>next.</span></h1>
        <p className="mt-4 max-w-[560px] text-[15.5px] leading-[1.5] text-[#d0d0d9] sm:mt-7 sm:text-[19px]"><span className="sm:hidden">Every ticket names its source. The rule locks on Solana before anyone stakes. You can only lose what you stake. No liquidation.</span><span className="hidden sm:inline">Fed, CPI, the peso, SOL, the CS2 Major. Every ticket names its source, and the rule locks on Solana before anyone stakes. You can only lose what you stake. No liquidation.</span></p>
        <div className="mt-6 grid w-full grid-cols-[1fr_auto] gap-2.5 sm:mt-8 sm:flex sm:w-auto sm:flex-row sm:gap-3"><Link className="t-pill t-pill-w max-sm:!px-5" href={start}><span className="sm:hidden">Start with $5</span><span className="hidden sm:inline">Start with $5 of USDC</span><I.ArrowRight className="size-5" /></Link><Link className="t-pill t-pill-g max-sm:!px-5" href="/now"><span className="sm:hidden">See tickets</span><span className="hidden sm:inline">See what is open</span></Link></div>
      </div>
      <HeroTicket />
      <HeroWide />
    </section>
  );
}
/* Desktop: the wide glass card shows a real ticket (the newest settled one, else the first open one). */
function HeroWide() {
  const done = useMarkets('settled'); const open = useMarkets('open');
  const m = done.data?.rows[0] ?? open.data?.rows[0];
  const t = m?.ticket; const settled = m?.status === 'settled' || m?.status === 'review';
  return (
    <div className="gp relative z-10 mt-14 hidden w-full max-w-[880px] overflow-hidden p-5 text-left sm:block sm:p-7">
      {m && t ? (
        <div className="grid gap-6 sm:grid-cols-[1.1fr_1fr] sm:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[.1em] text-[#9a9aa6]">{m.category} · {settled ? 'settled' : 'open'}</p>
            <p className="mt-2 text-[19px] font-semibold leading-snug sm:text-[22px]"><TitleText text={m.question} /></p>
            <p className="mt-3 flex items-center gap-2 font-mono text-[12px] text-[#9a9aa6]"><I.Lock className="size-3.5" />Rule locked · proof {t.ruleHash.slice(0, 8)}…</p>
          </div>
          <div className="flex items-center gap-3">
            {([['Source', t.source.name], ['Pot', `$${money(t.pot)}`]] as const).map(([a, b]) => <div key={a} className="gp min-w-0 flex-1 !rounded-[18px] p-3 text-center"><p className="font-mono text-[11px] text-[#9a9aa6]">{a}</p><p className="mt-1 truncate text-[13px] font-semibold text-[#4ade80]">{b}</p></div>)}
            <div className="rounded-[22px] bg-[#4ade80]/15 px-5 py-4 text-center" style={{ boxShadow: 'inset 0 0 0 1px #4ade80, 0 0 40px -4px #4ade80' }}><p className="t-disp text-[34px] text-[#4ade80]">{settled ? word(m.outcome) : `${chance(m)}%`}</p></div>
          </div>
        </div>
      ) : <div className="skeleton h-[92px] w-full" />}
    </div>
  );
}
/* Phones: instead of the wide settled card, a live bet ticket from a real open market (the look Henry picked). */
function HeroTicket() {
  const now = useNow(15000);
  const { data } = useMarkets('open');
  const m = data?.rows[0];
  return (
    <div className="relative z-10 mt-7 w-full sm:hidden">
      <div className="mb-2.5 flex items-center justify-between px-1 font-mono text-[10.5px] uppercase tracking-[.12em] text-white/70"><span className="flex items-center gap-2"><i className="t-dot" />Live now</span><Link href="/now" className="flex items-center gap-1 text-white/85">All tickets<I.ChevronRight className="size-3.5" glow={false} /></Link></div>
      {m ? <MarketTicket m={m} now={now} big /> : <MarketTicketSkeleton />}
      <div className="mt-3 grid grid-cols-3 gap-2">
        {([[I.Lock, 'Rules locked'], [I.Globe, 'Named source'], [I.Receipt, 'Solana receipt']] as const).map(([Ic, t]) => <div key={t} className="gp flex flex-col items-center gap-1.5 !rounded-[18px] px-1 py-3"><Ic className="size-5 text-white" /><span className="text-[11.5px] font-medium text-white/85">{t}</span></div>)}
      </div>
    </div>
  );
}

/* ================= 2. LIVE MARKETS — Viktor Oddy "motionsites" ================= */
const VK_TABS = [{ v: 'open', l: 'Open' }, { v: 'closing', l: 'Waiting' }, { v: 'settled', l: 'Settled' }] as const;
const VK_CATS = ['All', 'Crypto', 'Prints', 'Rates', 'Esports', 'Combo'];
export function MarketsViktor() {
  const [tab, setTab] = useState<'open' | 'closing' | 'settled'>('open'); const [cat, setCat] = useState('All');
  const now = useNow(15000);
  const { data } = useMarkets(tab, cat);
  const rows = data?.rows.slice(0, 8) ?? null;
  return (
    <section aria-labelledby="vk-h" className="ref ref-dark r-viktor relative overflow-hidden bg-[#0a0a0b] pb-20 pt-20">
      <div className="vk-grid pointer-events-none absolute inset-x-0 top-0 h-[420px] [mask-image:linear-gradient(to_bottom,#000,transparent)]" aria-hidden />
      <div className="pointer-events-none absolute left-1/2 top-[-140px] h-[420px] w-[900px] -translate-x-1/2 rotate-[-12deg] bg-[radial-gradient(closest-side,rgb(244_63_160/.45),transparent)] blur-2xl" aria-hidden />
      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="text-center">
          <h2 id="vk-h" className="font-[family-name:var(--font-archivo)] text-[clamp(44px,8vw,104px)] font-extrabold uppercase leading-[.9] tracking-[-0.01em] text-[#ffe4f2]" style={{ fontVariationSettings: "'wdth' 112", textShadow: '0 0 24px rgb(244 63 160 / .9), 0 0 70px rgb(244 63 160 / .6)' }}>Live right<br />now</h2>
          <p className="mt-4 text-[15px] text-[#e4e4e7]">Real numbers, named sources, rules locked.</p>
          <Link href="/now" className="mt-6 hidden h-12 items-center gap-2 rounded-full bg-[#f4f4f5] px-6 sm:inline-flex text-[15px] font-semibold text-[#0a0a0b] shadow-[0_0_0_4px_rgb(255_255_255/.08)]">Browse all tickets<I.ArrowRight className="size-4" /></Link>
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-3">
          <div className="grid w-full grid-cols-3 rounded-full bg-[#141416] p-1 ring-1 ring-white/10 sm:flex sm:w-auto" role="tablist" aria-label="Market status">
            {VK_TABS.map((t) => <button key={t.v} role="tab" aria-selected={tab === t.v} onClick={() => setTab(t.v)} className={clsx('h-9 rounded-full px-4 text-[14px] font-medium transition-colors', tab === t.v ? 'bg-[#2a2a2e] text-white' : 'text-[#a1a1aa] hover:text-white')}>{t.l}</button>)}
          </div>
          <div className="order-3 -mx-4 flex min-w-0 flex-1 basis-full gap-1 overflow-x-auto rounded-full px-4 sm:order-none sm:mx-0 sm:basis-auto sm:bg-[#141416] sm:p-1 sm:ring-1 sm:ring-white/10" aria-label="Topics">
            {VK_CATS.map((c) => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className={clsx('h-9 shrink-0 rounded-full px-4 text-[14px] font-medium', cat === c ? 'bg-[#2a2a2e] text-white' : 'bg-[#141416] text-[#a1a1aa] ring-1 ring-white/10 hover:text-white sm:bg-transparent sm:ring-0')}>{c}</button>)}
          </div>
          <Link href="/now" className="ml-auto hidden h-11 items-center gap-1.5 rounded-full bg-[#141416] px-4 sm:inline-flex text-[14px] text-[#d4d4d8] ring-1 ring-white/10">All<I.ChevronDown className="size-4 -rotate-90" /></Link>
        </div>
        <div className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:hidden">
          {rows ? rows.map((m) => <MarketTicket key={m.id} m={m} now={now} className="w-[86%] shrink-0 snap-center" />) : Array.from({ length: 2 }, (_, i) => <MarketTicketSkeleton key={i} className="w-[86%] shrink-0" />)}
        </div>
        {rows && rows.length > 0 ? <Link href="/now" className="mt-4 flex h-[52px] items-center justify-between rounded-full bg-[#141416] pl-5 pr-1.5 text-[15px] font-medium text-white ring-1 ring-white/10 sm:hidden">See every ticket<span className="grid size-10 place-items-center rounded-full bg-white text-black"><I.ArrowRight className="size-4" glow={false} /></span></Link> : null}
        <div className="mt-5 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {rows ? rows.map((m) => (
            <Link key={m.id} href={`/now/${m.slug}`} className="group w-[78%] shrink-0 snap-start sm:w-auto">
              <div className="on-art relative aspect-[16/10] overflow-hidden rounded-[14px] ring-1 ring-white/10" style={{ background: art(m.category) }}>
                <div className="absolute inset-0 bg-[radial-gradient(transparent_40%,rgb(0_0_0/.45))]" />
                <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[.08em] text-white/85 backdrop-blur">{m.status === 'settled' ? 'Settled' : timeLeft(m.deadline, now)}</span>
                <p className="absolute bottom-3 left-4 font-[family-name:var(--font-archivo)] text-[56px] font-extrabold leading-none text-white" style={{ fontVariationSettings: "'wdth' 110" }}>{m.status === 'settled' ? word(m.outcome) : `${chance(m)}%`}</p>
                <p className="absolute bottom-4 right-4 text-right font-mono text-[11px] uppercase text-white/75">{m.status === 'settled' ? 'result' : 'on yes'}</p>
              </div>
              <div className="mt-3 flex items-start gap-3"><p className="line-clamp-2 min-w-0 flex-1 text-[15.5px] font-semibold leading-snug text-white group-hover:underline"><TitleText text={m.question} /></p><span className="mt-0.5 shrink-0 text-[13px] text-[#a1a1aa]">{m.category}</span></div>
            </Link>
          )) : Array.from({ length: 4 }, (_, i) => <div key={i} className="w-[78%] shrink-0 sm:w-auto"><div className="skeleton aspect-[16/10] !rounded-[14px]" /><div className="skeleton mt-3 h-5 w-4/5" /></div>)}
          {rows && rows.length === 0 ? <p className="col-span-full py-10 text-center text-[#a1a1aa]">Nothing here right now. <Link href="/new" className="text-white underline">Make a combo</Link>, or check back: a new SOL ticket opens every half hour.</p> : null}
        </div>
      </div>
    </section>
  );
}

/* ================= 3. HOW IT WORKS — Csaba Kissi "Kinetics" ================= */
const KSTEPS = [
  { k: 'pick', t: 'Pick a ticket', I: I.LayoutGrid }, { k: 'lock', t: 'Rule is locked', I: I.Lock }, { k: 'stake', t: 'Stake Yes or No', I: I.Ticket },
  { k: 'read', t: 'Source is read', I: I.Globe }, { k: 'settle', t: 'Result on chain', I: I.ShieldCheck }, { k: 'receipt', t: 'Payout receipt', I: I.Receipt },
];
function KTile({ k }: { k: string }) {
  const c = 'grid h-[92px] place-items-center';
  if (k === 'pick') return <div className={c}><span className="rounded-md bg-[#2a2a2e] px-3 py-1.5 text-[12px] text-white">Fed cuts?</span></div>;
  if (k === 'lock') return <div className={c}><span className="rounded-full bg-[var(--kin)] px-3.5 py-1.5 text-[12px] font-bold text-black">Locked</span></div>;
  if (k === 'stake') return <div className={c}><span className="flex gap-1.5"><span className="rounded-md bg-[#4ade80] px-2.5 py-1 text-[12px] font-bold text-black">Yes</span><span className="rounded-md bg-[#2a2a2e] px-2.5 py-1 text-[12px] text-white">No</span></span></div>;
  if (k === 'read') return <div className={c}><span className="flex gap-1.5">{[0, 1, 2].map((i) => <i key={i} className="size-2 rounded-full" style={{ background: i === 2 ? '#6aa0ff' : 'var(--kin)', animation: `pulse-g 1.2s ${i * .2}s infinite` }} />)}</span></div>;
  if (k === 'settle') return <div className={c}><span className="h-9 w-6 rounded-[5px] bg-[var(--kin)] shadow-[0_0_20px_-4px_var(--kin)]" /></div>;
  return <div className={c}><span className="font-[family-name:var(--font-archivo)] text-[17px] font-extrabold text-white" style={{ fontVariationSettings: "'wdth' 112" }}>PAI<span className="text-[var(--kin)]">D</span></span></div>;
}
export function HowKinetics({ start }: { start: string }) {
  return (
    <section aria-labelledby="kin-h" className="ref ref-dark r-kin bg-[#0b0b0c] px-3 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto flex max-w-[1280px] overflow-hidden rounded-[22px] bg-[#121214] ring-1 ring-white/[.07]">
        <aside className="hidden w-[250px] shrink-0 border-r border-white/[.07] p-4 lg:block">
          <div className="flex items-center gap-3 pb-5"><LogoMark className="size-9" /><div><p className="font-mono text-[10px] uppercase tracking-[.1em] text-[#8a8a94]">Ticket</p><p className="text-[14px] font-bold uppercase text-white">How it works</p></div></div>
          <p className="mb-2 rounded-[10px] bg-[#2a1a08] px-3 py-2.5 text-[13.5px] text-white ring-1 ring-[var(--kin)]/40">Three steps for you</p>
          <p className="mb-4 rounded-[10px] bg-[#1c1830] px-3 py-2.5 text-[13.5px] text-white ring-1 ring-[#8b7cf6]/40">Three on Solana</p>
          <ul className="space-y-0.5">{KSTEPS.map(({ k, t, I: Ic }) => <li key={k} className="flex h-10 items-center gap-3 rounded-lg px-3 text-[13.5px] text-[#b4b4bc]"><Ic className="size-4 text-[#8a8a94]" glow={false} />{t}</li>)}</ul>
        </aside>
        <div className="min-w-0 flex-1 p-5 sm:p-10">
          <div className="-mx-5 -mt-5 mb-6 flex items-center gap-3 border-b border-white/[.07] px-5 py-3.5 sm:-mx-10 sm:-mt-10 sm:px-10 lg:hidden"><LogoMark className="size-8" /><div className="min-w-0 flex-1"><p className="font-mono text-[10px] uppercase tracking-[.1em] text-[#8a8a94]">Ticket</p><p className="text-[13.5px] font-bold uppercase text-white">How it works</p></div><span className="rounded-[8px] bg-[#2a1a08] px-2.5 py-1.5 text-[12px] text-white ring-1 ring-[var(--kin)]/40">6 steps</span></div>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.25fr_1fr] [&>*]:min-w-0">
            <div>
              <p className="font-mono text-[12px] uppercase tracking-[.12em] text-[var(--kin)]">{"// 3 steps · 4 taps · 0 fees"}</p>
              <h2 id="kin-h" className="kin-h mt-5 text-[clamp(38px,5.6vw,72px)] text-[#f4f1ea]">Pick. Stake.<br />Keep the <span className="text-[var(--kin)]">ticket.</span></h2>
              <p className="mt-5 font-mono text-[12.5px] text-[var(--kin)]">Rules that hold their weight.</p>
              <p className="mt-5 max-w-[460px] text-[17px] leading-[1.6] text-[#c9c9cf]">Open a ticket on a real number: SOL&apos;s price, a Fed decision, a CPI print, the peso. Its rule and source are locked on Solana before anyone stakes. Pick Yes or No with practice USDC. When the number is out, the result goes on chain and winners share the pot.</p>
              <Link href={start} className="mt-8 inline-flex h-12 items-center rounded-full bg-[var(--kin)] px-6 text-[15px] font-bold text-black shadow-[0_8px_30px_-6px_var(--kin)]">Start with $5 of USDC</Link>
            </div>
            <div>
              <div className="flex h-12 items-center gap-3 rounded-[12px] bg-[#1a1a1c] px-4 text-[14.5px] text-[#8a8a94] ring-1 ring-white/[.08]"><I.Search className="size-4" glow={false} />Six steps, four taps for you<kbd className="ml-auto rounded-md bg-[#2a2a2e] px-2 py-0.5 font-mono text-[11px] text-[#b4b4bc]">/</kbd></div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{KSTEPS.map((s) => <div key={s.k} className="kin-tile"><KTile k={s.k} /><p className="px-3 pb-2.5 font-mono text-[11px] text-[#8a8a94]">{s.k}</p></div>)}</div>
              <p className="mt-5 border-l-2 border-[var(--kin)] pl-4 font-mono text-[12.5px] leading-[1.7] text-[#a1a1aa]"><b className="text-white">Rules</b> locked before any stake.<br /><b className="text-white">Sources</b> named on every ticket.<br />No result? Everyone gets refunded.</p>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-4 rounded-[16px] bg-[radial-gradient(60%_120%_at_0%_100%,rgb(255_138_0/.12),transparent)] p-5 ring-1 ring-[var(--kin)]/30 sm:flex-row sm:items-center sm:p-6">
            <div className="min-w-0 flex-1"><p className="font-mono text-[11px] uppercase tracking-[.12em] text-[var(--kin)]">{"// Ticket · devnet USDC"}</p><p className="mt-2 text-[15.5px] text-[#d4d4d8]"><b className="text-white">$5 of USDC is waiting.</b> Google or email sign in, or bring Solflare.</p></div>
            <Link href={start} className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-[var(--kin)] px-6 text-[15px] font-bold text-black">Claim it</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= 4. PROOF — maxinspo "BoardUI" ================= */
export function ProofBoard() {
  const done = useMarkets('settled'); const openL = useMarkets('open');
  const rows = done.data?.rows ?? [];
  const traced = rows[0];
  const steps = (openL.data?.rows ?? []).slice(0, 7);
  const all = done.tickets ?? [];
  const locks = all.filter((t) => t.sigs.create).length;
  const decided = rows.filter((r) => r.status === 'settled').length;
  const score = rows.length ? Math.round((decided / rows.length) * 100) : 0;
  return (
    <section aria-labelledby="bd-h" className="ref ref-light r-board relative overflow-hidden bg-white pb-20 pt-24 text-[#0a0a0b]">
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[300px] justify-center gap-[9vw] opacity-80 [mask-image:linear-gradient(to_bottom,#000,transparent)]" aria-hidden>
        {['#7aa7ff', '#ffb3d9', '#9ec5ff', '#f9a8d4', '#a5b4fc'].map((c, i) => <span key={i} className="h-full w-[3px] blur-[6px]" style={{ background: `linear-gradient(${c}, transparent)` }} />)}
      </div>
      <div className="relative mx-auto max-w-[1240px] px-5 text-center">
        <span className="inline-flex h-7 items-center rounded-full bg-white px-3 text-[12px] text-[#3f3f46] shadow-[0_0_0_1px_rgb(0_0_0/.08)]">Every result is public</span>
        <h2 id="bd-h" className="mt-6 text-[clamp(40px,6.4vw,80px)] font-medium leading-[1.04] tracking-[-0.035em]">Proof you can open<br />for every <span className="underline decoration-[#c4c4cc] decoration-dotted decoration-[3px] underline-offset-[10px]">ticket</span></h2>
        <p className="mx-auto mt-6 max-w-[560px] text-[17px] leading-[1.55] text-[#52525b]">Each ticket keeps its locked rule, the source it names, the value read at the end, and a receipt on Solana for every step.</p>
        <div className="mt-8 flex justify-center gap-2"><Link href="/numbers" className="inline-flex h-10 items-center rounded-[10px] bg-[#2557e0] px-4 text-[14px] font-medium text-white">See the numbers</Link><Link href="/how-it-works" className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-white px-4 text-[14px] font-medium shadow-[0_0_0_1px_rgb(0_0_0/.1)]"><I.Scale className="size-4" />How it is checked</Link></div>
        <p className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13.5px] text-[#52525b]">{[['Solana', 'devnet'], ['Pyth', 'SOL price'], ['pm-AMM', 'odds and payouts'], ['Locked rules', 'proof on chain']].map(([a, b]) => <span key={a} className="inline-flex items-center gap-1.5"><b className="font-medium text-[#27272a]">{a}</b><span className="text-[#6b6b73]">{b}</span></span>)}</p>
      </div>
      <div className="relative mx-auto mt-12 flex max-w-[1320px] gap-4 overflow-x-auto px-5 pb-4 text-left lg:grid lg:grid-cols-4 lg:overflow-visible">
        <div className="bd-w w-[300px] shrink-0 lg:w-auto">
          <p className="text-[13px] text-[#52525b]">Last result</p>
          {traced ? <><p className="mt-1 line-clamp-2 text-[17px] font-semibold leading-snug">{traced.question}</p>
            <div className="mt-3 space-y-2">{[['Outcome', word(traced.status === 'review' ? null : traced.outcome)], ['Source', traced.ticket.source.name], ['Value read', traced.ticket.observed ?? '·'], ['Ended', new Date(traced.ticket.resolvesAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })]].map(([a, b]) => <div key={a} className="bd-in flex items-center justify-between px-3 py-2.5 text-[13.5px]"><span className="text-[#5c5c64]">{a}</span><b className="font-semibold">{b}</b></div>)}</div></> : done.data ? <p className="mt-3 text-[14px] text-[#5c5c64]">The first results land on 9 and 10 December. SOL tickets settle every half hour.</p> : <div className="skeleton mt-3 h-40" />}
        </div>
        <div className="bd-w w-[300px] shrink-0 lg:w-auto">
          <div className="flex items-center justify-between"><p className="text-[13px] text-[#52525b]">Odds now</p><span className="rounded-full bg-white px-2.5 py-1 text-[12px] shadow-[0_0_0_1px_rgb(0_0_0/.08)]">‹ open tickets ›</span></div>
          <p className="mt-1 text-[26px] font-semibold tracking-[-0.02em]">{openL.data ? steps.length : '·'}<span className="ml-1 text-[13px] font-normal text-[#5c5c64]">open, % on Yes</span></p>
          <div className="bd-in mt-3 flex h-[170px] items-end gap-1.5 p-3">{steps.map((s, i) => (
            <div key={s.id} className="relative flex h-full flex-1 items-end rounded-[6px] bg-[#ececef]" title={`${s.question}: ${chance(s)}% on Yes`}>
              <motion.div initial={{ height: 0 }} whileInView={{ height: `${Math.max(4, chance(s))}%` }} viewport={{ once: true }} transition={{ duration: .8, delay: i * .06, ease }} className="w-full rounded-[6px]" style={{ background: '#00d1b2' }} />
            </div>))}</div>
          <p className="mt-2 text-[12px] text-[#5c5c64]">One bar per open ticket, live from Solana</p>
        </div>
        <div className="bd-w w-[300px] shrink-0 lg:w-auto">
          <p className="text-[13px] text-[#52525b]">Settled</p><p className="mt-1 text-[22px] font-semibold">{rows.length ? `${rows.length} done` : 'None yet'}</p>
          <div className="relative mx-auto mt-2 grid size-[132px] place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90"><circle cx="50" cy="50" r="40" fill="none" stroke="#ececef" strokeWidth="11" /><motion.circle cx="50" cy="50" r="40" fill="none" stroke="url(#bdg)" strokeWidth="11" strokeLinecap="round" strokeDasharray="251" initial={{ strokeDashoffset: 251 }} whileInView={{ strokeDashoffset: 251 - (251 * score) / 100 }} viewport={{ once: true }} transition={{ duration: 1, ease }} /><defs><linearGradient id="bdg"><stop offset="0" stopColor="#6aa0ff" /><stop offset="1" stopColor="#f472b6" /></linearGradient></defs></svg>
            <span className="text-[30px] font-semibold">{score}</span>
          </div>
          <div className="mt-3 space-y-1.5 text-[13px]"><p className="bd-in flex justify-between px-3 py-2"><span className="flex items-center gap-2"><i className="size-2.5 rounded-sm bg-[#6aa0ff]" />Decided</span><b>{decided}/{rows.length}</b></p><p className="bd-in flex justify-between px-3 py-2"><span className="flex items-center gap-2"><i className="size-2.5 rounded-sm bg-[#f472b6]" />Refunded</span><b>{rows.length - decided}/{rows.length}</b></p></div>
        </div>
        <div className="bd-w w-[300px] shrink-0 lg:w-auto">
          <p className="text-[13px] text-[#52525b]">Receipts</p><p className="mt-1 text-[26px] font-semibold tracking-[-0.02em]">{done.tickets ? locks : '·'}<span className="ml-1 text-[13px] font-normal text-[#5c5c64]">rule locks on Solana</span></p>
          <div className="bd-in mt-3 grid grid-cols-6 gap-2 p-3">{Array.from({ length: 24 }, (_, i) => { const r = rows[i]; const col = !r ? '#ececef' : r.status === 'review' ? '#f59e0b' : r.outcome === 'yes' ? '#22c55e' : '#f43f5e'; return <span key={i} className="mx-auto size-6 rounded-full" style={{ boxShadow: `inset 0 0 0 3px ${col}`, opacity: r ? 1 : .6 }} title={r?.question} />; })}</div>
          <p className="mt-2 flex gap-3 text-[12px] text-[#5c5c64]"><span>● Yes</span><span>● No</span><span>● Refund</span></p>
        </div>
      </div>
    </section>
  );
}

/* ================= 5. WHY IT IS FAIR — wasimships "Motion" ================= */
function ParticleGlobe() {
  const ref = useRef<HTMLCanvasElement>(null); const reduce = useReducedMotion();
  useEffect(() => {
    const c = ref.current; if (!c) return; const g = c.getContext('2d'); if (!g) return;
    const N = 2600; const pts: [number, number, number, number][] = [];
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2; const r = Math.sqrt(1 - y * y); const th = i * 2.39996; pts.push([Math.cos(th) * r, y, Math.sin(th) * r, 0]); }
    // the Punch T (ticket bar + stem), drawn in particles inside the globe
    const bars: [number, number][] = []; for (let i = 0; i < 900; i++) { const b = i % 2; const x = b ? (Math.random() - .5) * .7 : (Math.random() - .5) * .16; const y = b ? .3 + (Math.random() - .5) * .2 : -.12 + (Math.random() - .5) * .6; bars.push([x, y]); }
    let t = 0, raf = 0;
    const draw = () => {
      const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (c.width !== w * d) { c.width = w * d; c.height = h * d; }
      const lt = document.documentElement.dataset.theme === 'light';
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); const R = Math.min(w, h) * .42, cx = w / 2, cy = h / 2;
      const a = t * .0025, ca = Math.cos(a), sa = Math.sin(a), tl = .35, ct = Math.cos(tl), st = Math.sin(tl);
      for (const p of pts) { const x = p[0] * ca + p[2] * sa, z0 = -p[0] * sa + p[2] * ca; const y = p[1] * ct - z0 * st, z = p[1] * st + z0 * ct; const k = (z + 1.3) / 2.3;
        g.fillStyle = lt ? `rgba(${Math.round(150 + 60 * k)},${Math.round(60 + 40 * (1 - k))},${Math.round(10 * k)},${.25 + .7 * k * k})` : `rgba(${255},${Math.round(150 + 80 * (1 - k))},${Math.round(30 * k)},${.15 + .75 * k * k})`; g.fillRect(cx + x * R, cy + y * R, 1.4, 1.4); }
      for (const [x, y] of bars) { g.fillStyle = y < -.38 && x > 0 ? (lt ? 'rgba(22,163,74,.95)' : 'rgba(74,222,128,.95)') : (lt ? 'rgba(60,40,20,.7)' : 'rgba(255,214,140,.75)'); g.fillRect(cx + x * R * .9, cy + y * R * .9, 1.3, 1.3); }
      t++; if (!reduce) raf = requestAnimationFrame(draw);
    };
    draw(); return () => cancelAnimationFrame(raf);
  }, [reduce]);
  return <canvas ref={ref} className="absolute inset-0 size-full" aria-hidden />;
}
const PROMISES = [
  { k: 'RULES LOCKED', t: 'The strike, the source and a proof code of the exact rule go on Solana before the first stake. Our program refuses to change them after.', I: I.Lock },
  { k: 'SOURCES NAMED', t: 'Every ticket names one official source: the Fed, BLS, BCRA, TCMB, PGL, or Pyth on Solana. SOL prices are checked by the program itself.', I: I.ShieldCheck },
  { k: 'NO RESULT = REFUND', t: 'If no result lands in time, anyone can void the ticket on pm-AMM and everyone gets their stake back.', I: I.Undo2 },
];
export function FairMotion() {
  const [copied, setCopied] = useState(false);
  return (
    <section aria-labelledby="mo-h" className="ref ref-dark r-motion relative overflow-hidden bg-black text-white">
      <div className="relative mx-auto max-w-[1100px] px-5 pt-16 sm:pt-20">
        <div className="relative mx-auto aspect-square w-full max-w-[560px]"><ParticleGlobe /></div>
        <div className="relative -mt-24 grid grid-cols-1 gap-8 sm:-mt-32 lg:grid-cols-[1.2fr_1fr] lg:items-end [&>*]:min-w-0">
          <div>
            <p className="inline-flex h-7 items-center gap-2 bg-[var(--mo-g)] px-2.5 font-mono text-[11px] font-semibold uppercase tracking-[.06em] text-black">Why it is fair <span className="opacity-60">page proof → Solana</span> ›</p>
            <h2 id="mo-h" className="mt-4 text-[clamp(30px,4vw,42px)] font-semibold leading-[1.1] tracking-[-0.025em]">A result you can check,<br />by people and code alike.</h2>
            <p className="mt-4 max-w-[440px] text-[16px] leading-[1.6] text-[#a1a1aa]">The hard part of a prediction is who decides. Ticket decides by a public rule, locked before the money.</p>
          </div>
          <div className="lg:text-right">
            <p className="text-[13px] text-[#a1a1aa]">Open source. Every step on Solana devnet.</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row lg:justify-end">
              <button onClick={async () => { try { await navigator.clipboard.writeText(SITE.program); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* blocked */ } }} className="flex h-12 min-w-0 items-center gap-3 border border-white/15 bg-[#0d0d0d] px-4 font-mono text-[13px] text-[#e4e4e7]" aria-label="Copy program address">
                <span className="truncate">program {SITE.program.slice(0, 8)}…{SITE.program.slice(-4)}</span>{copied ? <I.Check className="size-4 shrink-0 text-[var(--mo-g)]" /> : <I.Copy className="size-4 shrink-0 text-[#a1a1aa]" />}
              </button>
              <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center justify-center gap-2 bg-[var(--mo-y)] px-6 font-mono text-[12.5px] font-semibold uppercase tracking-[.06em] text-black">See it on chain ›</a>
            </div>
          </div>
        </div>
        <div className="mt-16 grid grid-cols-1 border-t border-white/10 sm:grid-cols-3">
          {PROMISES.map(({ k, t, I: Ic }, i) => (
            <motion.div key={k} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: .6, delay: i * .08, ease }} className={clsx('py-8 sm:px-6', i > 0 && 'border-t border-white/10 sm:border-l sm:border-t-0', i === 0 && 'sm:pl-0')}>
              <p className="flex items-center gap-2.5 font-mono text-[12px] font-semibold tracking-[.08em] text-white"><Ic className="size-[18px]" style={{ ['--icon-accent' as string]: '#ffd60a' }} />{k}</p>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#a1a1aa]">{t}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="mt-6 flex h-14 items-center justify-center gap-3 bg-[var(--mo-g)] px-4 font-mono text-[11.5px] font-semibold uppercase tracking-[.06em] text-black sm:text-[12px]">
        <LogoMark className="size-6" /><span className="hidden sm:inline">Rule lock</span><span className="truncate">locked before the first stake on every ticket</span><Link href="/numbers" className="shrink-0 bg-black px-3 py-2 text-[var(--mo-g)]">Open numbers ›</Link>
      </div>
    </section>
  );
}

/* ================= 6. BUILT ON — maxinspo "Libraries.dev" ================= */
const BUILT = [
  { n: 'Solana', M: SolanaMark, pos: 'lg:left-[46%] lg:top-[2%]' }, { n: 'Pollar', M: PollarMark, pos: 'lg:left-[13%] lg:top-[22%]' }, { n: 'Neon', M: NeonMark, pos: 'lg:right-[13%] lg:top-[26%]' },
  { n: 'Vercel', M: VercelMark, pos: 'lg:left-[8%] lg:top-[74%]' }, { n: 'Solflare', M: SolflareMark, pos: 'lg:right-[22%] lg:top-[82%]' },
];
export function BuiltLibraries({ start }: { start: string }) {
  return (
    <section aria-labelledby="lib-h" className="ref ref-dark r-lib bg-[#121214] py-20 text-white">
      <div className="relative mx-auto max-w-[1100px] px-5 lg:h-[620px]">
        <div className="flex justify-center gap-3 lg:contents">
          {BUILT.map(({ n, M, pos }, i) => (
            <motion.div key={n} className={clsx('lib-tile lg:absolute', pos)} animate={{ y: [0, -6, 0] }} transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}>
              <div className="grid size-11 place-items-center sm:size-[76px]"><M className="size-5 text-[#d4d4d8] drop-shadow-[0_0_12px_rgb(255_255_255/.35)] sm:size-8" /></div>
            </motion.div>
          ))}
        </div>
        <div className="relative mt-12 text-center lg:absolute lg:inset-x-0 lg:top-[30%] lg:mt-0">
          <span className="inline-flex h-7 items-center rounded-full bg-[#1c1c1f] px-3 font-mono text-[12px] text-[#a1a1aa] ring-1 ring-white/10">5 tools · all real, all in use</span>
          <h2 id="lib-h" className="mt-4 text-[clamp(32px,4.2vw,46px)] font-semibold leading-[1.1] tracking-[-0.025em]">Built on tools<br />you can check</h2>
          <p className="mt-3 text-[16px] text-[#a1a1aa]">Money and receipts on Solana, with Pyth prices and pm-AMM odds. Sign in by Pollar or Solflare. Data in Neon.</p>
          <div className="mt-6 flex justify-center gap-2"><a href={SITE.github} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-[#2a2a2e] px-4 text-[14px] font-medium"><GithubMark className="size-4" />Read the code</a><Link href={start} className="inline-flex h-10 items-center rounded-full bg-[#1660d6] px-4 text-[14px] font-medium">Open the app</Link></div>
        </div>
      </div>
      <p className="mt-14 text-center text-[13px] text-[#71717a] lg:mt-0">Running every ticket today</p>
      <ul className="mx-auto mt-5 flex max-w-[900px] flex-wrap justify-center gap-x-10 gap-y-4 px-5">{BUILT.map(({ n, M }) => <li key={n} className="flex items-center gap-2 text-[19px] font-semibold tracking-[-0.02em] text-[#8a8a94]"><M className="size-5" />{n}</li>)}</ul>
    </section>
  );
}

/* ================= 7. FAQ — Dionis Selami "ThinkUI" ================= */
const FAQ = [
  { q: 'Is this real money?', a: 'No. You stake Circle devnet USDC (mint 4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU) on a practice network. Nothing here can cost you real money. The code is not audited.', k: 'PRACTICE MONEY ONLY', I: I.Wallet },
  { q: 'Who decides the result?', a: 'The rule does. SOL tickets are settled by our program reading Pyth on chain. Fed, CPI, FX and CS2 tickets are settled from the official page the rule names, with a proof code of that page saved on Solana.', k: 'OFFICIAL SOURCES', I: I.Gavel },
  { q: 'What if there is no result?', a: 'Nobody wins on a guess. If no result lands in time, the ticket is voided and everyone gets back what they staked.', k: 'NO RESULT, NO LOSS', I: I.Undo2 },
  { q: 'Can the rules change?', a: 'No. The rule and a proof code of its exact text go on Solana before the first stake, and our program refuses to change them after.', k: 'RULES CANNOT CHANGE', I: I.Lock },
  { q: 'Do I need a wallet?', a: 'No. Sign in with Google or email through Pollar and we pay every network fee. Or sign in with Solflare and use your own wallet.', k: 'NO WALLET NEEDED', I: I.KeyRound },
  { q: 'Are there fees?', a: 'Ticket takes nothing. The losing side pays the winners. Odds and payouts come from pm-AMM, the market program we build on. Only outside traders who buy and sell on pm-AMM pay its 2% fee, and half of that goes back into the pot.', k: 'NO TICKET FEES', I: I.Receipt },
];
export function FaqThink() {
  const { tickets } = useMarkets('settled');
  const stats = [[tickets ? String(tickets.length) : '·', 'TICKETS LISTED'], [tickets ? String(tickets.filter((t) => t.status === 'settled' || t.status === 'resolved').length) : '·', 'RESULTS GIVEN'], [tickets ? String(tickets.filter((t) => t.sigs.create).length) : '·', 'RULE LOCKS'], ['4', 'TAPS TO STAKE'], ['$5', 'PRACTICE USDC'], ['0', 'TICKET FEES']];
  return (
    <section id="faq" aria-labelledby="tk-h" className="ref ref-dark r-think bg-[#161314] py-16 text-[#f4efe9] sm:py-24">
      <div className="mx-auto max-w-[1100px] px-5">
        <div className="grid grid-cols-2 overflow-hidden rounded-[14px] ring-1 ring-white/10 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map(([n, l], i) => <div key={l} className={clsx('p-4 sm:p-5', 'border-white/10', i % 2 && 'border-l', i >= 2 && 'border-t', 'sm:border-l sm:[&:nth-child(3n+1)]:border-l-0 lg:border-t-0 lg:[&:nth-child(3n+1)]:border-l lg:first:border-l-0')}><p className="font-mono text-[34px] leading-none text-[#ece6df]">{n}</p><p className="mt-2 font-mono text-[10px] tracking-[.12em] text-[#9b918b]">{l}</p></div>)}
        </div>
        <p className="mt-4 text-[13.5px] text-[#9b918b]">Counted live from the database and Solana, not projections. Open <code className="font-mono text-[#ece6df]">/numbers</code> for more.</p>
        <h2 id="tk-h" className="mt-14 text-[clamp(34px,4.6vw,52px)] sm:mt-20 font-medium leading-[1.05] tracking-[-0.03em]">Questions, with the<br />answers attached.</h2>
        <p className="mt-4 max-w-[540px] text-[16px] leading-[1.6] text-[#b5aca6]">A ticket nobody can check is a ticket nobody should trust. Here is what people ask first, and where to see it for yourself.</p>
        <div className="mt-8 space-y-2.5 sm:hidden">
          {FAQ.map(({ q, a, k, I: Ic }, i) => (
            <details key={q} className="tk-card group p-0 [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center gap-3.5 p-4">
                <span className="fci-tile !size-10 !rounded-[13px] [&>svg]:!size-[18px]"><Ic style={{ ['--icon-accent' as string]: '#f9a8c9' }} /></span>
                <span className="min-w-0 flex-1 text-[16px] font-medium leading-snug">{q}</span>
                <I.Plus className="size-5 shrink-0 text-[#b5aca6] transition-transform duration-300 group-open:rotate-45" glow={false} />
              </summary>
              <div className="px-4 pb-4 pl-[70px]"><p className="text-[14.5px] leading-[1.6] text-[#b5aca6]">{a}</p><p className="mt-3 font-mono text-[10.5px] tracking-[.08em] text-[#9b918b]">{k}</p></div>
            </details>
          ))}
        </div>
        <div className="mt-10 hidden grid-cols-1 gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {FAQ.map(({ q, a, k, I: Ic }, i) => (
            <motion.article key={q} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: .5, delay: (i % 3) * .06, ease }} className="tk-card flex flex-col p-6">
              <Ic className="size-[18px] text-[#e8dcd6]" style={{ ['--icon-accent' as string]: '#f9a8c9' }} />
              <h3 className="mt-5 text-[18px] font-medium">{q}</h3>
              <p className="mt-2 flex-1 text-[14.5px] leading-[1.6] text-[#b5aca6]">{a}</p>
              <p className="mt-6 border-t border-white/10 pt-4 font-mono text-[11px] tracking-[.08em] text-[#9b918b]">{k}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= 8. FINAL CTA — maxinspo "Watermelon UI" ================= */
function MiniShot({ m, className }: { m?: Market; className?: string }) {
  return (
    <div className={clsx('w-[230px] overflow-hidden rounded-[10px] bg-[#0d0d0d] p-2 shadow-[0_30px_60px_-20px_#000] ring-1 ring-white/15', className)}>
      <div className="on-art relative h-[120px] rounded-[6px]" style={{ background: art(m?.category ?? 'Tech') }}><p className="absolute bottom-2 left-3 font-[family-name:var(--font-archivo)] text-[34px] font-extrabold text-white">{m ? `${chance(m)}%` : '·'}</p></div>
      {m ? <p className="mt-2 line-clamp-2 px-1 text-[12px] font-semibold text-white"><TitleText text={m.question} /></p> : <div className="skeleton mx-1 mt-2 h-8" />}
      <div className="mt-2 flex gap-1 px-1 pb-1"><span className="flex-1 rounded bg-[#4ade80] py-1 text-center text-[10px] font-bold text-black">Yes</span><span className="flex-1 rounded bg-white/10 py-1 text-center text-[10px] text-white">No</span></div>
    </div>
  );
}
export function CtaWatermelon({ start }: { start: string }) {
  const { data } = useMarkets('open');
  const r = data?.rows ?? [];
  return (
    <section aria-labelledby="wm-h" className="ref ref-dark r-wm relative overflow-hidden bg-[#121212] text-white">
      <div className="relative mx-auto max-w-[1240px] border-x border-white/[.06] px-5 pb-20 pt-20 text-center sm:pb-56">
        {['left-0 top-0', 'right-0 top-0'].map((p) => <span key={p} className={`absolute ${p} -translate-x-1/2 -translate-y-1/2 text-white/30`} aria-hidden>+</span>)}
        <p className="inline-flex h-8 items-center border border-[var(--wm)]/40 bg-[var(--wm)]/5 px-3 font-mono text-[11.5px] font-semibold uppercase tracking-[.12em] text-[var(--wm)]">Free devnet USDC</p>
        <h2 id="wm-h" className="mt-7 text-[clamp(42px,6.4vw,82px)] font-medium leading-[1.02] tracking-[-0.035em]">Pick your first side.<br />Fair for <span className="text-[var(--wm)]">everyone</span></h2>
        <p className="mx-auto mt-6 max-w-[520px] font-mono text-[15px] leading-[1.6] text-[#a1a1aa]">$5 of USDC to start. Rules locked, sources named, refunds when there is no result. No strings attached.</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row"><Link href={start} className="inline-flex h-12 items-center justify-center gap-2 bg-[var(--wm)] px-6 font-mono text-[14px] font-semibold text-black">Start with $5 ↗</Link><Link href="/now" className="inline-flex h-12 items-center justify-center border border-white/15 bg-[#0d0d0d] px-6 font-mono text-[14px] font-semibold">Browse tickets</Link></div>
        <p className="mt-12 font-mono text-[11px] uppercase tracking-[.14em] text-[#71717a]">Live on Solana devnet</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">{['0 Ticket fees', 'Rules locked first', '100% receipts'].map((t) => <span key={t} className="border border-white/10 bg-[#171717] px-3 py-2 font-mono text-[11.5px] uppercase tracking-[.08em] text-[#d4d4d8]">{t}</span>)}</div>
        <div className="relative mx-auto mt-10 h-[210px] max-w-[340px] sm:hidden" aria-hidden>
          <MiniShot m={r[1]} className="absolute left-0 top-6 !w-[190px] rotate-[-9deg]" />
          <MiniShot m={r[0]} className="absolute right-0 top-0 !w-[190px] rotate-[7deg]" />
        </div>
        <MiniShot m={r[0]} className="absolute bottom-6 left-4 hidden rotate-[-14deg] sm:block" />
        <MiniShot m={r[1]} className="absolute bottom-[-30px] left-[22%] hidden rotate-[-6deg] lg:block" />
        <MiniShot m={r[2]} className="absolute bottom-10 right-4 hidden rotate-[12deg] sm:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[radial-gradient(50%_100%_at_50%_100%,rgb(126_211_33/.18),transparent)]" aria-hidden />
      </div>
    </section>
  );
}

/* ================= 9. FOOTER — Marcelo "Grainient" collections ================= */
const FCOL = [
  { t: 'Now', d: 'Open tickets with live odds and locked rules.', href: '/now', bg: 'radial-gradient(90% 60% at 30% 60%, rgb(255 60 40 / .9), transparent 40%), linear-gradient(170deg, #0b1220 0%, #6b7f99 45%, #0b1220 75%)', I: I.LayoutGrid },
  { t: 'My tickets', d: 'Every stake you made, its result and its receipt.', href: '/tickets', bg: 'radial-gradient(60% 60% at 30% 30%, #ffe24a, transparent 60%), radial-gradient(70% 70% at 80% 40%, #5aa8ff, transparent 60%), radial-gradient(70% 70% at 30% 90%, #ff4fd8, transparent 60%), #ffa07a', I: I.Ticket },
  { t: 'Make a combo', d: 'Put two open tickets together. Both must hit.', href: '/new', bg: 'radial-gradient(80% 60% at 50% 100%, #e9e3ff, transparent 50%), radial-gradient(70% 60% at 50% 70%, #6d28ff, transparent 70%), #07040f', I: I.PlusCircle },
];
export function FooterGrainient() {
  const { me } = useSession();
  return (
    <footer className="ref ref-dark r-grain bg-black pb-10 pt-16 text-white">
      <div className="mx-auto max-w-[1280px] px-3 sm:px-5">
        <div className="-mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
          {FCOL.map(({ t, d, href, bg, I: Ic }) => (
            <Link key={t} href={href} className="group w-[80%] shrink-0 snap-center rounded-[18px] bg-[#141414] p-1.5 pb-5 md:w-auto">
              <div className="on-art relative aspect-[16/9] overflow-hidden rounded-[14px] md:aspect-[1/1.05]" style={{ background: bg }}><span className="absolute left-3 top-3 inline-flex h-7 items-center gap-1.5 rounded-full bg-black/35 px-2.5 text-[12px] text-white backdrop-blur"><Ic className="size-3.5" />Featured</span></div>
              <p className="mt-4 px-4 text-[17px] font-medium group-hover:underline">{t}</p><p className="mt-1 px-4 text-[13.5px] text-[#a1a1aa]">{d}</p>
            </Link>
          ))}
        </div>
        <div className="mt-10 flex justify-center"><Link href={me ? '/now' : '/login'} className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--gr)] px-6 text-[15px] font-semibold text-black"><I.Bolt className="size-4" style={{ ['--icon-accent' as string]: '#000' }} glow={false} />{me ? 'Open the app' : 'Pick your first side'}</Link></div>
        <div className="mt-16 grid grid-cols-2 gap-10 border-t border-white/10 px-2 pt-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] [&>*]:min-w-0">
          <div className="col-span-2 md:col-span-1"><Logo className="text-white" /><p className="mt-4 max-w-xs text-[14px] leading-[1.6] text-[#a1a1aa]">Yes or no tickets on real numbers. The rule locks on Solana first, and every result has a receipt.</p>
            <div className="mt-5 flex gap-2"><a href={SITE.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="grid size-10 place-items-center rounded-full bg-[#141414] ring-1 ring-white/10"><GithubMark className="size-4" /></a><a href={SITE.x} target="_blank" rel="noreferrer" aria-label="X" className="grid size-10 place-items-center rounded-full bg-[#141414] ring-1 ring-white/10"><XMark className="size-3.5" /></a></div></div>
          {[['Product', [['/now', 'Now'], ['/new', 'Make a combo'], ['/tickets', 'My tickets'], ['/numbers', 'Numbers']]], ['Learn', [['/how-it-works', 'How it works'], ['/about', 'About'], ['/#faq', 'Questions'], [SITE.docs, 'Docs']]], ['Build', [[SITE.github, 'GitHub'], [SITE.programUrl, 'Solana program'], [SITE.x, 'X']]]].map(([h, ls]) => (
            <div key={h as string}><p className="text-[13px] text-[#71717a]">{h as string}</p><ul className="mt-3 space-y-2">{(ls as string[][]).map(([href, l]) => <li key={l}>{href.startsWith('http') ? <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[14.5px] text-[#e4e4e7] hover:text-white">{l}<I.ArrowUpRight className="size-3.5 text-[#71717a]" /></a> : <Link href={href} className="text-[14.5px] text-[#e4e4e7] hover:text-white">{l}</Link>}</li>)}</ul></div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-3 rounded-[16px] bg-[#0e0e0e] p-3 ring-1 ring-white/10 sm:flex-row sm:items-center sm:p-4">
          <span className="flex items-center gap-2 text-[13.5px] font-medium"><SolanaMark className="size-4" />Program on devnet</span>
          <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="min-w-0 truncate font-mono text-[12px] text-[#a1a1aa] hover:text-white sm:ml-auto">{SITE.program}</a>
          <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="inline-flex h-9 shrink-0 items-center gap-1 self-start rounded-full bg-[#1c1c1c] px-3 text-[13px]">Explorer<I.ArrowUpRight className="size-3.5" /></a>
        </div>
        <div className="mt-6 flex flex-col gap-3 px-2 font-mono text-[11.5px] text-[#a1a1aa] sm:flex-row sm:items-center sm:justify-between"><p>Runs on Solana devnet, no real money. Not audited.</p><nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/terms" className="hover:text-white">Terms</Link><Link href="/privacy" className="hover:text-white">Privacy</Link><Link href="/disclaimer" className="hover:text-white">Risk notice</Link><a href={`${SITE.github}/blob/main/LICENSE`} target="_blank" rel="noreferrer" className="hover:text-white">MIT License</a></nav><p>© 2026 Ticket · Built in Accra</p></div>
      </div>
    </footer>
  );
}

export function LandingV10() {
  const { me } = useSession(); const start = me ? '/now' : '/login';
  useLenis();
  return (
    <div className="bg-[#050507]">
      <TideNav />
      <main>
        <TideHero start={start} />
        <MarketsViktor />
        <HowKinetics start={start} />
        <ProofBoard />
        <FairMotion />
        <BuiltLibraries start={start} />
        <FaqThink />
        <CtaWatermelon start={start} />
      </main>
      <FooterGrainient />
    </div>
  );
}

/* Lenis smooth scroll on capable desktops only (never with reduced motion or touch). */
export function useLenis() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) return;
    let stop = () => {};
    import('lenis').then(({ default: Lenis }) => { const l = new Lenis({ lerp: .11 }); let r = 0; const f = (t: number) => { l.raf(t); r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); stop = () => { cancelAnimationFrame(r); l.destroy(); }; }).catch(() => {});
    return () => stop();
  }, []);
}
