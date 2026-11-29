'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import clsx from 'clsx';
import { useApi, timeLeft } from '@/lib/client/api';
import { useNow } from '@/components/ui';
import { useSession } from '@/lib/client/session';
import type { MarketList, Market } from '@/lib/client/types';
import * as I from '@/components/icons';
import { IconTile } from '@/components/icons';
import { TideNav } from './TideNav';
import { SolanaMark, PollarMark, FirecrawlMark, ElevenMark, SupabaseMark, GithubMark, XMark, SITE } from '@/components/site/brands';
import { Logo, LogoMark } from '@/components/Logo';
import { art, chance, ease, traceTotal, word, type ProofData } from './shared';
import { MarketTicket, MarketTicketSkeleton } from './MarketTicket';
const Shader = dynamic(() => import('./TideShader'), { ssr: false, loading: () => <div className="t-still" aria-hidden /> });

/* ================= 1. HERO — Himanshu "Scrolltide" (Henry's pick C, unchanged) ================= */
export function TideHero({ start }: { start: string }) {
  return (
    <section className="on-art relative flex min-h-[100svh] flex-col items-center overflow-hidden bg-[#050507] px-4 pb-10 pt-[104px] text-center text-white sm:px-5 sm:pt-36">
      <Shader />
      <div className="relative z-10 flex flex-col items-center">
        <span className="t-eyebrow mb-5 sm:mb-7"><i className="t-dot" />3 referees · 0 fees · on Solana</span>
        <h1 className="t-disp text-[44px] sm:text-[clamp(50px,9.2vw,148px)]">Bet on anything.<br />Every call comes<br />with <span className="text-[#4ade80]" style={{ textShadow: '0 0 60px rgb(74 222 128 / .55)' }}>proof.</span></h1>
        <p className="mt-4 max-w-[560px] text-[15.5px] leading-[1.5] text-[#d0d0d9] sm:mt-7 sm:text-[19px]"><span className="sm:hidden">Rules lock first. Three AI referees quote the source. Every verdict is a receipt on Solana.</span><span className="hidden sm:inline">Rules lock before the first bet. Three AI referees must quote the source. Every verdict is a receipt on Solana.</span></p>
        <div className="mt-6 grid w-full grid-cols-[1fr_auto] gap-2.5 sm:mt-8 sm:flex sm:w-auto sm:flex-row sm:gap-3"><Link className="t-pill t-pill-w max-sm:!px-5" href={start}><span className="sm:hidden">Start with 2 USDC</span><span className="hidden sm:inline">Start with 2 free USDC</span><I.ArrowRight className="size-5" /></Link><Link className="t-pill t-pill-g max-sm:!px-5" href="/proof"><span className="sm:hidden">See proof</span><span className="hidden sm:inline">Watch a market settle</span></Link></div>
      </div>
      <HeroTicket />
      <div className="gp relative z-10 mt-14 hidden w-full max-w-[880px] overflow-hidden p-5 text-left sm:block sm:p-7">
        <div className="grid gap-6 sm:grid-cols-[1.1fr_1fr] sm:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[.1em] text-[#9a9aa6]">Money · settled</p>
            <p className="mt-2 text-[19px] font-semibold leading-snug sm:text-[22px]">Will Bitcoin trade above 50,000 US dollars at the deadline?</p>
            <p className="mt-3 flex items-center gap-2 font-mono text-[12px] text-[#9a9aa6]"><I.Lock className="size-3.5" />Rules locked · fingerprint 4f2a9c81…</p>
          </div>
          <div className="flex items-center gap-3">
            {['A', 'B', 'C'].map((r) => <div key={r} className="gp flex-1 !rounded-[18px] p-3 text-center"><p className="font-mono text-[11px] text-[#9a9aa6]">Ref {r}</p><p className="mt-1 text-[13px] font-semibold text-[#4ade80]">Yes ✓</p></div>)}
            <div className="rounded-[22px] bg-[#4ade80]/15 px-5 py-4 text-center" style={{ boxShadow: 'inset 0 0 0 1px #4ade80, 0 0 40px -4px #4ade80' }}><p className="t-disp text-[34px] text-[#4ade80]">YES</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
/* Phones: instead of the wide settled card, a live bet ticket from a real open market (the look Henry picked). */
function HeroTicket() {
  const now = useNow(15000);
  const { data } = useApi<MarketList>('/api/markets?status=open&page=1');
  const m = data?.rows[0];
  return (
    <div className="relative z-10 mt-7 w-full sm:hidden">
      <div className="mb-2.5 flex items-center justify-between px-1 font-mono text-[10.5px] uppercase tracking-[.12em] text-white/70"><span className="flex items-center gap-2"><i className="t-dot" />Live now</span><Link href="/markets" className="flex items-center gap-1 text-white/85">All markets<I.ChevronRight className="size-3.5" glow={false} /></Link></div>
      {m ? <MarketTicket m={m} now={now} big /> : <MarketTicketSkeleton />}
      <div className="mt-3 grid grid-cols-3 gap-2">
        {([[I.Lock, 'Rules locked'], [I.Scale, '3 referees'], [I.Receipt, 'Solana receipt']] as const).map(([Ic, t]) => <div key={t} className="gp flex flex-col items-center gap-1.5 !rounded-[18px] px-1 py-3"><Ic className="size-5 text-white" /><span className="text-[11.5px] font-medium text-white/85">{t}</span></div>)}
      </div>
    </div>
  );
}

/* ================= 2. LIVE MARKETS — Viktor Oddy "motionsites" ================= */
const VK_TABS = [{ v: 'open', l: 'Open' }, { v: 'closing', l: 'Closing soon' }, { v: 'settled', l: 'Settled' }] as const;
const VK_CATS = ['All', 'Money', 'Tech', 'Sport', 'World', 'Weather', 'Culture'];
export function MarketsViktor() {
  const [tab, setTab] = useState<'open' | 'closing' | 'settled'>('open'); const [cat, setCat] = useState('All');
  const now = useNow(15000);
  const { data } = useApi<MarketList>(`/api/markets?status=${tab}&page=1${cat !== 'All' ? `&category=${cat}` : ''}`);
  const rows = data?.rows.slice(0, 8) ?? null;
  return (
    <section aria-labelledby="vk-h" className="ref ref-dark r-viktor relative overflow-hidden bg-[#0a0a0b] pb-20 pt-20">
      <div className="vk-grid pointer-events-none absolute inset-x-0 top-0 h-[420px] [mask-image:linear-gradient(to_bottom,#000,transparent)]" aria-hidden />
      <div className="pointer-events-none absolute left-1/2 top-[-140px] h-[420px] w-[900px] -translate-x-1/2 rotate-[-12deg] bg-[radial-gradient(closest-side,rgb(244_63_160/.45),transparent)] blur-2xl" aria-hidden />
      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="text-center">
          <h2 id="vk-h" className="font-[family-name:var(--font-archivo)] text-[clamp(44px,8vw,104px)] font-extrabold uppercase leading-[.9] tracking-[-0.01em] text-[#ffe4f2]" style={{ fontVariationSettings: "'wdth' 112", textShadow: '0 0 24px rgb(244 63 160 / .9), 0 0 70px rgb(244 63 160 / .6)' }}>Live right<br />now</h2>
          <p className="mt-4 text-[15px] text-[#e4e4e7]">Real questions, real prices, rules locked.</p>
          <Link href="/markets" className="mt-6 hidden h-12 items-center gap-2 rounded-full bg-[#f4f4f5] px-6 sm:inline-flex text-[15px] font-semibold text-[#0a0a0b] shadow-[0_0_0_4px_rgb(255_255_255/.08)]">Browse all markets<I.ArrowRight className="size-4" /></Link>
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-3">
          <div className="grid w-full grid-cols-3 rounded-full bg-[#141416] p-1 ring-1 ring-white/10 sm:flex sm:w-auto" role="tablist" aria-label="Market status">
            {VK_TABS.map((t) => <button key={t.v} role="tab" aria-selected={tab === t.v} onClick={() => setTab(t.v)} className={clsx('h-9 rounded-full px-4 text-[14px] font-medium transition-colors', tab === t.v ? 'bg-[#2a2a2e] text-white' : 'text-[#a1a1aa] hover:text-white')}>{t.l}</button>)}
          </div>
          <div className="order-3 -mx-4 flex min-w-0 flex-1 basis-full gap-1 overflow-x-auto rounded-full px-4 sm:order-none sm:mx-0 sm:basis-auto sm:bg-[#141416] sm:p-1 sm:ring-1 sm:ring-white/10" aria-label="Topics">
            {VK_CATS.map((c) => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className={clsx('h-9 shrink-0 rounded-full px-4 text-[14px] font-medium', cat === c ? 'bg-[#2a2a2e] text-white' : 'bg-[#141416] text-[#a1a1aa] ring-1 ring-white/10 hover:text-white sm:bg-transparent sm:ring-0')}>{c}</button>)}
          </div>
          <Link href="/markets" className="ml-auto hidden h-11 items-center gap-1.5 rounded-full bg-[#141416] px-4 sm:inline-flex text-[14px] text-[#d4d4d8] ring-1 ring-white/10">All<I.ChevronDown className="size-4 -rotate-90" /></Link>
        </div>
        <div className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:hidden">
          {rows ? rows.map((m) => <MarketTicket key={m.id} m={m} now={now} className="w-[86%] shrink-0 snap-center" />) : Array.from({ length: 2 }, (_, i) => <MarketTicketSkeleton key={i} className="w-[86%] shrink-0" />)}
        </div>
        {rows && rows.length > 0 ? <Link href="/markets" className="mt-4 flex h-[52px] items-center justify-between rounded-full bg-[#141416] pl-5 pr-1.5 text-[15px] font-medium text-white ring-1 ring-white/10 sm:hidden">See every market<span className="grid size-10 place-items-center rounded-full bg-white text-black"><I.ArrowRight className="size-4" glow={false} /></span></Link> : null}
        <div className="mt-5 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {rows ? rows.map((m) => (
            <Link key={m.id} href={`/markets/${m.slug}`} className="group w-[78%] shrink-0 snap-start sm:w-auto">
              <div className="on-art relative aspect-[16/10] overflow-hidden rounded-[14px] ring-1 ring-white/10" style={{ background: art(m.category) }}>
                <div className="absolute inset-0 bg-[radial-gradient(transparent_40%,rgb(0_0_0/.45))]" />
                <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[.08em] text-white/85 backdrop-blur">{m.status === 'settled' ? 'Settled' : timeLeft(m.deadline, now)}</span>
                <p className="absolute bottom-3 left-4 font-[family-name:var(--font-archivo)] text-[56px] font-extrabold leading-none text-white" style={{ fontVariationSettings: "'wdth' 110" }}>{m.status === 'settled' ? word(m.outcome) : `${chance(m)}%`}</p>
                <p className="absolute bottom-4 right-4 text-right font-mono text-[11px] uppercase text-white/75">{m.status === 'settled' ? 'verdict' : 'chance of yes'}</p>
              </div>
              <div className="mt-3 flex items-start gap-3"><p className="line-clamp-2 min-w-0 flex-1 text-[15.5px] font-semibold leading-snug text-white group-hover:underline">{m.question}</p><span className="mt-0.5 shrink-0 text-[13px] text-[#a1a1aa]">{m.category}</span></div>
            </Link>
          )) : Array.from({ length: 4 }, (_, i) => <div key={i} className="w-[78%] shrink-0 sm:w-auto"><div className="skeleton aspect-[16/10] !rounded-[14px]" /><div className="skeleton mt-3 h-5 w-4/5" /></div>)}
          {rows && rows.length === 0 ? <p className="col-span-full py-10 text-center text-[#a1a1aa]">Nothing here yet. <Link href="/make" className="text-white underline">Ask the first question</Link>.</p> : null}
        </div>
      </div>
    </section>
  );
}

/* ================= 3. HOW IT WORKS — Csaba Kissi "Kinetics" ================= */
const KSTEPS = [
  { k: 'ask', t: 'Ask a question', I: I.MessageSquareText }, { k: 'lock', t: 'Rules get locked', I: I.Lock }, { k: 'bet', t: 'Bet Yes or No', I: I.Ticket },
  { k: 'read', t: 'Referees read', I: I.Globe }, { k: 'vote', t: 'Quotes checked', I: I.ShieldCheck }, { k: 'receipt', t: 'Receipt on Solana', I: I.Receipt },
];
function KTile({ k }: { k: string }) {
  const c = 'grid h-[92px] place-items-center';
  if (k === 'ask') return <div className={c}><span className="rounded-md bg-[#2a2a2e] px-3 py-1.5 text-[12px] text-white">Will it rain?</span></div>;
  if (k === 'lock') return <div className={c}><span className="rounded-full bg-[var(--kin)] px-3.5 py-1.5 text-[12px] font-bold text-black">Locked</span></div>;
  if (k === 'bet') return <div className={c}><span className="flex gap-1.5"><span className="rounded-md bg-[#4ade80] px-2.5 py-1 text-[12px] font-bold text-black">Yes</span><span className="rounded-md bg-[#2a2a2e] px-2.5 py-1 text-[12px] text-white">No</span></span></div>;
  if (k === 'read') return <div className={c}><span className="flex gap-1.5">{[0, 1, 2].map((i) => <i key={i} className="size-2 rounded-full" style={{ background: i === 2 ? '#6aa0ff' : 'var(--kin)', animation: `pulse-g 1.2s ${i * .2}s infinite` }} />)}</span></div>;
  if (k === 'vote') return <div className={c}><span className="h-9 w-6 rounded-[5px] bg-[var(--kin)] shadow-[0_0_20px_-4px_var(--kin)]" /></div>;
  return <div className={c}><span className="font-[family-name:var(--font-archivo)] text-[17px] font-extrabold text-white" style={{ fontVariationSettings: "'wdth' 112" }}>PROO<span className="text-[var(--kin)]">F</span></span></div>;
}
export function HowKinetics({ start }: { start: string }) {
  return (
    <section aria-labelledby="kin-h" className="ref ref-dark r-kin bg-[#0b0b0c] px-3 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto flex max-w-[1280px] overflow-hidden rounded-[22px] bg-[#121214] ring-1 ring-white/[.07]">
        <aside className="hidden w-[250px] shrink-0 border-r border-white/[.07] p-4 lg:block">
          <div className="flex items-center gap-3 pb-5"><LogoMark className="size-9" /><div><p className="font-mono text-[10px] uppercase tracking-[.1em] text-[#8a8a94]">Fair Call</p><p className="text-[14px] font-bold uppercase text-white">How it works</p></div></div>
          <p className="mb-2 rounded-[10px] bg-[#2a1a08] px-3 py-2.5 text-[13.5px] text-white ring-1 ring-[var(--kin)]/40">Three steps for you</p>
          <p className="mb-4 rounded-[10px] bg-[#1c1830] px-3 py-2.5 text-[13.5px] text-white ring-1 ring-[#8b7cf6]/40">Three for the referee</p>
          <ul className="space-y-0.5">{KSTEPS.map(({ k, t, I: Ic }) => <li key={k} className="flex h-10 items-center gap-3 rounded-lg px-3 text-[13.5px] text-[#b4b4bc]"><Ic className="size-4 text-[#8a8a94]" glow={false} />{t}</li>)}</ul>
        </aside>
        <div className="min-w-0 flex-1 p-5 sm:p-10">
          <div className="-mx-5 -mt-5 mb-6 flex items-center gap-3 border-b border-white/[.07] px-5 py-3.5 sm:-mx-10 sm:-mt-10 sm:px-10 lg:hidden"><LogoMark className="size-8" /><div className="min-w-0 flex-1"><p className="font-mono text-[10px] uppercase tracking-[.1em] text-[#8a8a94]">Fair Call</p><p className="text-[13.5px] font-bold uppercase text-white">How it works</p></div><span className="rounded-[8px] bg-[#2a1a08] px-2.5 py-1.5 text-[12px] text-white ring-1 ring-[var(--kin)]/40">6 steps</span></div>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.25fr_1fr] [&>*]:min-w-0">
            <div>
              <p className="font-mono text-[12px] uppercase tracking-[.12em] text-[var(--kin)]">{"// 3 steps · 0 fees"}</p>
              <h2 id="kin-h" className="kin-h mt-5 text-[clamp(38px,5.6vw,72px)] text-[#f4f1ea]">Ask. Bet.<br />Get the <span className="text-[var(--kin)]">proof.</span></h2>
              <p className="mt-5 font-mono text-[12.5px] text-[var(--kin)]">Rules that hold their weight.</p>
              <p className="mt-5 max-w-[460px] text-[17px] leading-[1.6] text-[#c9c9cf]">Type or say a question. The referee turns it into rules with sources and locks them on Solana. You bet Yes or No with USDC (Circle devnet). At the deadline three AI referees read the pages, quote them, and two must agree.</p>
              <Link href={start} className="mt-8 inline-flex h-12 items-center rounded-full bg-[var(--kin)] px-6 text-[15px] font-bold text-black shadow-[0_8px_30px_-6px_var(--kin)]">Start with 2 free USDC</Link>
            </div>
            <div>
              <div className="flex h-12 items-center gap-3 rounded-[12px] bg-[#1a1a1c] px-4 text-[14.5px] text-[#8a8a94] ring-1 ring-white/[.08]"><I.Search className="size-4" glow={false} />Six steps, about forty seconds<kbd className="ml-auto rounded-md bg-[#2a2a2e] px-2 py-0.5 font-mono text-[11px] text-[#b4b4bc]">/</kbd></div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{KSTEPS.map((s) => <div key={s.k} className="kin-tile"><KTile k={s.k} /><p className="px-3 pb-2.5 font-mono text-[11px] text-[#8a8a94]">{s.k}</p></div>)}</div>
              <p className="mt-5 border-l-2 border-[var(--kin)] pl-4 font-mono text-[12.5px] leading-[1.7] text-[#a1a1aa]"><b className="text-white">Rules</b> locked before any bet.<br /><b className="text-white">Quotes</b> checked word for word.<br />Unclear? Everyone gets refunded.</p>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-4 rounded-[16px] bg-[radial-gradient(60%_120%_at_0%_100%,rgb(255_138_0/.12),transparent)] p-5 ring-1 ring-[var(--kin)]/30 sm:flex-row sm:items-center sm:p-6">
            <div className="min-w-0 flex-1"><p className="font-mono text-[11px] uppercase tracking-[.12em] text-[var(--kin)]">{"// Fair Call · devnet USDC"}</p><p className="mt-2 text-[15.5px] text-[#d4d4d8]"><b className="text-white">2 USDC (Circle devnet) is waiting.</b> Google or email sign in, no wallet, no seed words.</p></div>
            <Link href={start} className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-[var(--kin)] px-6 text-[15px] font-bold text-black">Claim it</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= 4. PROOF — maxinspo "BoardUI" ================= */
export function ProofBoard() {
  const { data } = useApi<ProofData>('/api/proof');
  const rows = data?.rows ?? [];
  const traced = rows.find((r) => r.trace && r.trace.length > 2) ?? rows.find((r) => r.outcome === 'yes' || r.outcome === 'no') ?? rows[0];
  const steps = traced?.trace ?? [];
  const max = Math.max(1, ...steps.map((s) => s.ms));
  const total = traceTotal(steps);
  const decided = rows.filter((r) => r.outcome === 'yes' || r.outcome === 'no').length;
  const score = rows.length ? Math.round((decided / rows.length) * 100) : 0;
  return (
    <section aria-labelledby="bd-h" className="ref ref-light r-board relative overflow-hidden bg-white pb-20 pt-24 text-[#0a0a0b]">
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[300px] justify-center gap-[9vw] opacity-80 [mask-image:linear-gradient(to_bottom,#000,transparent)]" aria-hidden>
        {['#7aa7ff', '#ffb3d9', '#9ec5ff', '#f9a8d4', '#a5b4fc'].map((c, i) => <span key={i} className="h-full w-[3px] blur-[6px]" style={{ background: `linear-gradient(${c}, transparent)` }} />)}
      </div>
      <div className="relative mx-auto max-w-[1240px] px-5 text-center">
        <span className="inline-flex h-7 items-center rounded-full bg-white px-3 text-[12px] text-[#3f3f46] shadow-[0_0_0_1px_rgb(0_0_0/.08)]">Every verdict is public</span>
        <h2 id="bd-h" className="mt-6 text-[clamp(40px,6.4vw,80px)] font-medium leading-[1.04] tracking-[-0.035em]">Proof you can open<br />for every <span className="underline decoration-[#c4c4cc] decoration-dotted decoration-[3px] underline-offset-[10px]">verdict</span></h2>
        <p className="mx-auto mt-6 max-w-[560px] text-[17px] leading-[1.55] text-[#52525b]">Each settled market keeps the pages the referees read, the quotes they gave, how long every step took, and a receipt on Solana.</p>
        <div className="mt-8 flex justify-center gap-2"><Link href="/proof" className="inline-flex h-10 items-center rounded-[10px] bg-[#2557e0] px-4 text-[14px] font-medium text-white">See the proof</Link><Link href="/how-it-works" className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-white px-4 text-[14px] font-medium shadow-[0_0_0_1px_rgb(0_0_0/.1)]"><I.Scale className="size-4" />How it is checked</Link></div>
        <p className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13.5px] text-[#52525b]">{[['Solana', 'devnet'], ['Firecrawl', 'page reads'], ['3 referees', '2 must agree'], ['sha256', 'rule lock']].map(([a, b]) => <span key={a} className="inline-flex items-center gap-1.5"><b className="font-medium text-[#27272a]">{a}</b><span className="text-[#6b6b73]">{b}</span></span>)}</p>
      </div>
      <div className="relative mx-auto mt-12 flex max-w-[1320px] gap-4 overflow-x-auto px-5 pb-4 text-left lg:grid lg:grid-cols-4 lg:overflow-visible">
        <div className="bd-w w-[300px] shrink-0 lg:w-auto">
          <p className="text-[13px] text-[#52525b]">Last verdict</p>
          {traced ? <><p className="mt-1 line-clamp-2 text-[17px] font-semibold leading-snug">{traced.question}</p>
            <div className="mt-3 space-y-2">{[['Outcome', word(traced.outcome)], ['Status', traced.status], ['Steps traced', String(steps.length)], ['Finished', traced.finished_at ? new Date(traced.finished_at).toLocaleDateString() : '·']].map(([a, b]) => <div key={a} className="bd-in flex items-center justify-between px-3 py-2.5 text-[13.5px]"><span className="text-[#5c5c64]">{a}</span><b className="font-semibold">{b}</b></div>)}</div></> : <div className="skeleton mt-3 h-40" />}
        </div>
        <div className="bd-w w-[300px] shrink-0 lg:w-auto">
          <div className="flex items-center justify-between"><p className="text-[13px] text-[#52525b]">Timing</p><span className="rounded-full bg-white px-2.5 py-1 text-[12px] shadow-[0_0_0_1px_rgb(0_0_0/.08)]">‹ this verdict ›</span></div>
          <p className="mt-1 text-[26px] font-semibold tracking-[-0.02em]">{total ? (total / 1000).toFixed(1) : '·'}<span className="ml-1 text-[13px] font-normal text-[#5c5c64]">seconds total</span></p>
          <div className="bd-in mt-3 flex h-[170px] items-end gap-1.5 p-3">{(steps.length ? steps : Array.from({ length: 6 }, () => null)).slice(0, 7).map((s, i) => (
            <div key={i} className="relative flex h-full flex-1 items-end rounded-[6px] bg-[#ececef]" title={s ? `${s.label}: ${s.ms} ms` : ''}>
              <motion.div initial={{ height: 0 }} whileInView={{ height: s ? `${Math.max(8, (s.ms / max) * 100)}%` : `${[30, 72, 64, 58, 22, 40][i]}%` }} viewport={{ once: true }} transition={{ duration: .8, delay: i * .06, ease }} className="w-full rounded-[6px]" style={{ background: !s ? '#d4d4d8' : !s.ok ? '#fb7185' : '#00d1b2' }} />
            </div>))}</div>
          <p className="mt-2 text-[12px] text-[#5c5c64]">{steps.length ? 'read · referees · quote check · Solana write' : 'Step timings show on newly settled markets'}</p>
        </div>
        <div className="bd-w w-[300px] shrink-0 lg:w-auto">
          <p className="text-[13px] text-[#52525b]">Agreement</p><p className="mt-1 text-[22px] font-semibold">{score >= 60 ? 'Strong' : rows.length ? 'Careful' : '·'}</p>
          <div className="relative mx-auto mt-2 grid size-[132px] place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90"><circle cx="50" cy="50" r="40" fill="none" stroke="#ececef" strokeWidth="11" /><motion.circle cx="50" cy="50" r="40" fill="none" stroke="url(#bdg)" strokeWidth="11" strokeLinecap="round" strokeDasharray="251" initial={{ strokeDashoffset: 251 }} whileInView={{ strokeDashoffset: 251 - (251 * score) / 100 }} viewport={{ once: true }} transition={{ duration: 1, ease }} /><defs><linearGradient id="bdg"><stop offset="0" stopColor="#6aa0ff" /><stop offset="1" stopColor="#f472b6" /></linearGradient></defs></svg>
            <span className="text-[30px] font-semibold">{score}</span>
          </div>
          <div className="mt-3 space-y-1.5 text-[13px]"><p className="bd-in flex justify-between px-3 py-2"><span className="flex items-center gap-2"><i className="size-2.5 rounded-sm bg-[#6aa0ff]" />Decided</span><b>{decided}/{rows.length}</b></p><p className="bd-in flex justify-between px-3 py-2"><span className="flex items-center gap-2"><i className="size-2.5 rounded-sm bg-[#f472b6]" />Refunded</span><b>{rows.length - decided}/{rows.length}</b></p></div>
        </div>
        <div className="bd-w w-[300px] shrink-0 lg:w-auto">
          <p className="text-[13px] text-[#52525b]">Receipts</p><p className="mt-1 text-[26px] font-semibold tracking-[-0.02em]">{data?.stats.locks ?? '·'}<span className="ml-1 text-[13px] font-normal text-[#5c5c64]">rule locks on Solana</span></p>
          <div className="bd-in mt-3 grid grid-cols-6 gap-2 p-3">{Array.from({ length: 24 }, (_, i) => { const r = rows[i]; const col = !r ? '#ececef' : r.outcome === 'yes' ? '#22c55e' : r.outcome === 'no' ? '#f43f5e' : '#f59e0b'; return <span key={i} className="mx-auto size-6 rounded-full" style={{ boxShadow: `inset 0 0 0 3px ${col}`, opacity: r ? 1 : .6 }} title={r?.question} />; })}</div>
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
    // the Tally bars, drawn in particles inside the globe
    const bars: [number, number][] = []; for (let i = 0; i < 900; i++) { const b = i % 2; const x = (b ? .16 : -.16) + (Math.random() - .5) * .2; const h = b ? .55 : .7; const y = (Math.random() - .5) * h * 2 + (b ? .07 : 0); bars.push([x - y * .2, y]); }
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
  { k: 'RULES LOCKED', t: 'A fingerprint of the exact rules goes on Solana before the first bet. Change one word and it no longer matches.', I: I.Lock },
  { k: 'QUOTES CHECKED', t: 'Each referee must copy the sentence that backs its answer. We match it against the saved page. No match, no vote.', I: I.ShieldCheck },
  { k: 'UNCLEAR = REFUND', t: 'Two of three must agree with real quotes. If not, nobody wins on a guess and everyone gets their money back.', I: I.Undo2 },
];
export function FairMotion() {
  const [copied, setCopied] = useState(false);
  return (
    <section aria-labelledby="mo-h" className="ref ref-dark r-motion relative overflow-hidden bg-black text-white">
      <div className="relative mx-auto max-w-[1100px] px-5 pt-16 sm:pt-20">
        <div className="relative mx-auto aspect-square w-full max-w-[560px]"><ParticleGlobe /></div>
        <div className="relative -mt-24 grid grid-cols-1 gap-8 sm:-mt-32 lg:grid-cols-[1.2fr_1fr] lg:items-end [&>*]:min-w-0">
          <div>
            <p className="inline-flex h-7 items-center gap-2 bg-[var(--mo-g)] px-2.5 font-mono text-[11px] font-semibold uppercase tracking-[.06em] text-black">Why it is fair <span className="opacity-60">sha256 → Solana</span> ›</p>
            <h2 id="mo-h" className="mt-4 text-[clamp(30px,4vw,42px)] font-semibold leading-[1.1] tracking-[-0.025em]">A referee you can check,<br />by people and code alike.</h2>
            <p className="mt-4 max-w-[440px] text-[16px] leading-[1.6] text-[#a1a1aa]">The hard part of a market is who decides. We made that part checkable, end to end.</p>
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
        <LogoMark className="size-6" /><span className="hidden sm:inline">Rule lock</span><span className="truncate">fingerprint verified on every market</span><Link href="/proof" className="shrink-0 bg-black px-3 py-2 text-[var(--mo-g)]">Open proof ›</Link>
      </div>
    </section>
  );
}

/* ================= 6. BUILT ON — maxinspo "Libraries.dev" ================= */
const BUILT = [
  { n: 'Solana', M: SolanaMark, pos: 'lg:left-[46%] lg:top-[2%]' }, { n: 'Pollar', M: PollarMark, pos: 'lg:left-[13%] lg:top-[22%]' }, { n: 'Firecrawl', M: FirecrawlMark, pos: 'lg:right-[13%] lg:top-[26%]' },
  { n: 'ElevenLabs', M: ElevenMark, pos: 'lg:left-[8%] lg:top-[74%]' }, { n: 'Supabase', M: SupabaseMark, pos: 'lg:right-[22%] lg:top-[82%]' },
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
          <p className="mt-3 text-[16px] text-[#a1a1aa]">Money and receipts on Solana. Sign in by Pollar. Pages read by Firecrawl.</p>
          <div className="mt-6 flex justify-center gap-2"><a href={SITE.github} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-[#2a2a2e] px-4 text-[14px] font-medium"><GithubMark className="size-4" />Read the code</a><Link href={start} className="inline-flex h-10 items-center rounded-full bg-[#1660d6] px-4 text-[14px] font-medium">Open the app</Link></div>
        </div>
      </div>
      <p className="mt-14 text-center text-[13px] text-[#71717a] lg:mt-0">Running every market today</p>
      <ul className="mx-auto mt-5 flex max-w-[900px] flex-wrap justify-center gap-x-10 gap-y-4 px-5">{BUILT.map(({ n, M }) => <li key={n} className="flex items-center gap-2 text-[19px] font-semibold tracking-[-0.02em] text-[#8a8a94]"><M className="size-5" />{n}</li>)}</ul>
    </section>
  );
}

/* ================= 7. FAQ — Dionis Selami "ThinkUI" ================= */
const FAQ = [
  { q: 'Is this real money?', a: 'No. You play with USDC (Circle devnet) on Solana devnet, a test network. Nothing here can cost you real money.', k: 'TEST_USDC_ONLY', I: I.Wallet },
  { q: 'Who decides the result?', a: 'Three AI referees, each on its own. They read the pages the rules name and must quote the line that backs their answer. Two of three must agree.', k: 'THREE_REFEREES', I: I.Gavel },
  { q: 'What if it is unclear?', a: 'Nobody wins on a guess. If the referees disagree or the pages say nothing, everyone gets back what they put in.', k: 'REFUND_RULE', I: I.Undo2 },
  { q: 'Can the rules change?', a: 'No. A fingerprint of the rules goes on Solana before the first bet. Anyone can check the rules used at the end are the same.', k: 'RULE_LOCK', I: I.Lock },
  { q: 'Do I need a wallet?', a: 'No. Sign in with Google or email through Pollar. We pay every network fee.', k: 'NO_SEED_WORDS', I: I.KeyRound },
  { q: 'How do I check a verdict?', a: 'Open Proof. Every verdict links its Solana receipt, each quote, and how long every step took.', k: 'OPEN_PROOF', I: I.Receipt },
];
export function FaqThink() {
  const { data } = useApi<ProofData>('/api/proof');
  const stats = [[data?.stats.markets ?? '·', 'MARKETS MADE'], [data?.stats.verdicts ?? '·', 'VERDICTS GIVEN'], [data?.stats.locks ?? '·', 'RULE LOCKS'], ['3', 'REFEREES EACH'], ['2/3', 'MUST AGREE'], ['0', 'FEES']];
  return (
    <section id="faq" aria-labelledby="tk-h" className="ref ref-dark r-think bg-[#161314] py-16 text-[#f4efe9] sm:py-24">
      <div className="mx-auto max-w-[1100px] px-5">
        <div className="grid grid-cols-2 overflow-hidden rounded-[14px] ring-1 ring-white/10 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map(([n, l], i) => <div key={l} className={clsx('p-4 sm:p-5', 'border-white/10', i % 2 && 'border-l', i >= 2 && 'border-t', 'sm:border-l sm:[&:nth-child(3n+1)]:border-l-0 lg:border-t-0 lg:[&:nth-child(3n+1)]:border-l lg:first:border-l-0')}><p className="font-mono text-[34px] leading-none text-[#ece6df]">{n}</p><p className="mt-2 font-mono text-[10px] tracking-[.12em] text-[#9b918b]">{l}</p></div>)}
        </div>
        <p className="mt-4 text-[13.5px] text-[#9b918b]">Counted live from the database, not projections. Open <code className="font-mono text-[#ece6df]">/proof</code> and it shows the same numbers.</p>
        <h2 id="tk-h" className="mt-14 text-[clamp(34px,4.6vw,52px)] sm:mt-20 font-medium leading-[1.05] tracking-[-0.03em]">Questions, with the<br />answers attached.</h2>
        <p className="mt-4 max-w-[540px] text-[16px] leading-[1.6] text-[#b5aca6]">A market nobody can check is a market nobody should trust. Here is what people ask first, and where to see it for yourself.</p>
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
      <div className="on-art relative h-[120px] rounded-[6px]" style={{ background: art(m?.category ?? 'Tech') }}><p className="absolute bottom-2 left-3 font-[family-name:var(--font-archivo)] text-[34px] font-extrabold text-white">{m ? `${chance(m)}%` : '62%'}</p></div>
      <p className="mt-2 line-clamp-2 px-1 text-[12px] font-semibold text-white">{m?.question ?? 'Will it rain in Accra on Sunday?'}</p>
      <div className="mt-2 flex gap-1 px-1 pb-1"><span className="flex-1 rounded bg-[#4ade80] py-1 text-center text-[10px] font-bold text-black">Yes</span><span className="flex-1 rounded bg-white/10 py-1 text-center text-[10px] text-white">No</span></div>
    </div>
  );
}
export function CtaWatermelon({ start }: { start: string }) {
  const { data } = useApi<MarketList>('/api/markets?status=open&page=1');
  const r = data?.rows ?? [];
  return (
    <section aria-labelledby="wm-h" className="ref ref-dark r-wm relative overflow-hidden bg-[#121212] text-white">
      <div className="relative mx-auto max-w-[1240px] border-x border-white/[.06] px-5 pb-20 pt-20 text-center sm:pb-56">
        {['left-0 top-0', 'right-0 top-0'].map((p) => <span key={p} className={`absolute ${p} -translate-x-1/2 -translate-y-1/2 text-white/30`} aria-hidden>+</span>)}
        <p className="inline-flex h-8 items-center border border-[var(--wm)]/40 bg-[var(--wm)]/5 px-3 font-mono text-[11.5px] font-semibold uppercase tracking-[.12em] text-[var(--wm)]">Free devnet USDC</p>
        <h2 id="wm-h" className="mt-7 text-[clamp(42px,6.4vw,82px)] font-medium leading-[1.02] tracking-[-0.035em]">Make your first call.<br />Fair for <span className="text-[var(--wm)]">everyone</span></h2>
        <p className="mx-auto mt-6 max-w-[520px] font-mono text-[15px] leading-[1.6] text-[#a1a1aa]"> 2 free USDC to start. Rules locked, quotes checked, refunds when it is unclear. No strings attached.</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row"><Link href={start} className="inline-flex h-12 items-center justify-center gap-2 bg-[var(--wm)] px-6 font-mono text-[14px] font-semibold text-black">Start with 2 USDC ↗</Link><Link href="/markets" className="inline-flex h-12 items-center justify-center border border-white/15 bg-[#0d0d0d] px-6 font-mono text-[14px] font-semibold">Browse markets</Link></div>
        <p className="mt-12 font-mono text-[11px] uppercase tracking-[.14em] text-[#71717a]">Live on Solana devnet</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">{['0 fees', '3 referees', '100% receipts'].map((t) => <span key={t} className="border border-white/10 bg-[#171717] px-3 py-2 font-mono text-[11.5px] uppercase tracking-[.08em] text-[#d4d4d8]">{t}</span>)}</div>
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
  { t: 'Markets', d: 'Open questions with live prices and locked rules.', href: '/markets', bg: 'radial-gradient(90% 60% at 30% 60%, rgb(255 60 40 / .9), transparent 40%), linear-gradient(170deg, #0b1220 0%, #6b7f99 45%, #0b1220 75%)', I: I.LayoutGrid },
  { t: 'Proof', d: 'Every verdict, its quotes, timings and Solana receipt.', href: '/proof', bg: 'radial-gradient(60% 60% at 30% 30%, #ffe24a, transparent 60%), radial-gradient(70% 70% at 80% 40%, #5aa8ff, transparent 60%), radial-gradient(70% 70% at 30% 90%, #ff4fd8, transparent 60%), #ffa07a', I: I.ShieldCheck },
  { t: 'Make a market', d: 'Say a question; the referee writes fair rules for it.', href: '/make', bg: 'radial-gradient(80% 60% at 50% 100%, #e9e3ff, transparent 50%), radial-gradient(70% 60% at 50% 70%, #6d28ff, transparent 70%), #07040f', I: I.PlusCircle },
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
        <div className="mt-10 flex justify-center"><Link href={me ? '/markets' : '/login'} className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--gr)] px-6 text-[15px] font-semibold text-black"><I.Bolt className="size-4" style={{ ['--icon-accent' as string]: '#000' }} glow={false} />{me ? 'Open the app' : 'Start making calls'}</Link></div>
        <div className="mt-16 grid grid-cols-2 gap-10 border-t border-white/10 px-2 pt-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] [&>*]:min-w-0">
          <div className="col-span-2 md:col-span-1"><Logo className="text-white" /><p className="mt-4 max-w-xs text-[14px] leading-[1.6] text-[#a1a1aa]">Prediction markets where the rules lock first, three referees quote the source, and every verdict is a receipt.</p>
            <div className="mt-5 flex gap-2"><a href={SITE.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="grid size-10 place-items-center rounded-full bg-[#141414] ring-1 ring-white/10"><GithubMark className="size-4" /></a><a href={SITE.x} target="_blank" rel="noreferrer" aria-label="X" className="grid size-10 place-items-center rounded-full bg-[#141414] ring-1 ring-white/10"><XMark className="size-3.5" /></a></div></div>
          {[['Product', [['/markets', 'Markets'], ['/make', 'Make a market'], ['/bets', 'My bets'], ['/proof', 'Proof']]], ['Learn', [['/how-it-works', 'How it works'], ['/about', 'About'], ['/#faq', 'Questions'], [SITE.docs, 'Docs']]], ['Build', [[SITE.github, 'GitHub'], [SITE.programUrl, 'Solana program'], [SITE.x, 'X']]]].map(([h, ls]) => (
            <div key={h as string}><p className="text-[13px] text-[#71717a]">{h as string}</p><ul className="mt-3 space-y-2">{(ls as string[][]).map(([href, l]) => <li key={l}>{href.startsWith('http') ? <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[14.5px] text-[#e4e4e7] hover:text-white">{l}<I.ArrowUpRight className="size-3.5 text-[#71717a]" /></a> : <Link href={href} className="text-[14.5px] text-[#e4e4e7] hover:text-white">{l}</Link>}</li>)}</ul></div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-3 rounded-[16px] bg-[#0e0e0e] p-3 ring-1 ring-white/10 sm:flex-row sm:items-center sm:p-4">
          <span className="flex items-center gap-2 text-[13.5px] font-medium"><SolanaMark className="size-4" />Program on devnet</span>
          <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="min-w-0 truncate font-mono text-[12px] text-[#a1a1aa] hover:text-white sm:ml-auto">{SITE.program}</a>
          <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="inline-flex h-9 shrink-0 items-center gap-1 self-start rounded-full bg-[#1c1c1c] px-3 text-[13px]">Explorer<I.ArrowUpRight className="size-3.5" /></a>
        </div>
        <div className="mt-6 flex flex-col gap-3 px-2 font-mono text-[11.5px] text-[#a1a1aa] sm:flex-row sm:items-center sm:justify-between"><p>USDC (Circle devnet) test money only. Solana devnet, not real funds.</p><nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/terms" className="hover:text-white">Terms</Link><Link href="/privacy" className="hover:text-white">Privacy</Link><Link href="/disclaimer" className="hover:text-white">USDC (Circle devnet)</Link><a href={`${SITE.github}/blob/main/LICENSE`} target="_blank" rel="noreferrer" className="hover:text-white">MIT License</a></nav><p>© 2026 Fair Call · Built in Accra</p></div>
      </div>
    </footer>
  );
}

export function LandingV10() {
  const { me } = useSession(); const start = me ? '/markets' : '/login';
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
