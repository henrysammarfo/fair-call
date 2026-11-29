'use client';
import { useLive } from '@/lib/client/live';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { Search, ChevronLeft, ChevronRight, CloudSun } from '@/components/icons';
import Link from 'next/link';
import { useSession } from '@/lib/client/session';
import { money } from '@/lib/client/api';
import { Check, ArrowRight, Gift } from '@/components/icons';
import { SolanaMark, PollarMark, FirecrawlMark, ElevenMark, SupabaseMark } from '@/components/site/brands';
import { MarketCard, MarketCardSkeleton } from '@/components/MarketCard';
import { MarketTicket, MarketTicketSkeleton } from '@/components/v10/MarketTicket';
import { IconTile, Lock, Scale, Receipt, PlusCircle } from '@/components/icons';
import { Empty, ErrorBox, LinkButton, useNow } from '@/components/ui';
import { useApi } from '@/lib/client/api';
import { CATEGORIES, type MarketList } from '@/lib/client/types';

const VIEWS = [{ value: 'open', label: 'Open' }, { value: 'closing', label: 'Deciding' }, { value: 'settled', label: 'Settled' }] as const;

export function MarketsView() {
  const sp = useSearchParams(); const router = useRouter(); const path = usePathname();
  const status = sp.get('status') || 'open'; const category = sp.get('category') || 'All';
  const page = Math.max(1, Number(sp.get('page') || 1) || 1); const qParam = sp.get('q') || '';
  const [qText, setQText] = useState(qParam);
  const now = useNow(15000);
  const set = (patch: Record<string, string | number | null>) => {
    const n = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) { if (v === null || v === '' || (k === 'page' && v === 1)) n.delete(k); else n.set(k, String(v)); }
    if (!('page' in patch)) n.delete('page');
    router.replace(`${path}${n.size ? '?' + n : ''}`, { scroll: false });
  };
  useEffect(() => { const t = setTimeout(() => { if (qText !== qParam) set({ q: qText || null }); }, 350); return () => clearTimeout(t); });
  const url = `/api/markets?status=${status}&page=${page}${category !== 'All' ? `&category=${category}` : ''}${qParam ? `&q=${encodeURIComponent(qParam)}` : ''}`;
  const { data, error, loading, reload } = useApi<MarketList>(url, { refreshMs: 30000 });
  useLive('markets', () => { reload(); });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.per)) : 1;

  return (
    <div>
      <PhoneHero total={data?.total} status={status} />
      <div className="hidden sm:block"><JiroHero total={data?.total} /></div>
      <div className="mk-bar sticky top-16 z-30 -mx-4 mb-5 flex flex-wrap items-center gap-2.5 px-4 py-3 sm:-mx-6 sm:mb-6 sm:gap-3 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="mk-tabs grid w-full grid-cols-3 rounded-full p-1 sm:flex sm:w-auto" role="tablist" aria-label="Market status">
          {VIEWS.map((v) => <button key={v.value} role="tab" aria-selected={status === v.value} onClick={() => set({ status: v.value === 'open' ? null : v.value })} className={clsx('relative h-9 rounded-full px-4 text-[14px] font-medium transition-colors', status === v.value ? 'mk-tab-on' : 'mk-tab')}>{v.label}</button>)}
        </div>
        <label className="relative order-3 w-full sm:order-none sm:ml-auto sm:w-72">
          <span className="sr-only">Search questions</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#71717a]" glow={false} aria-hidden />
          <input value={qText} onChange={(e) => setQText(e.target.value)} placeholder="Search questions" className="h-11 w-full rounded-full bg-[#141418] pl-10 pr-4 text-[16px] text-white ring-1 ring-white/10 outline-none placeholder:text-[#71717a] focus-visible:ring-[#8b5cf6]" />
        </label>
        <div className="order-4 -mx-4 flex w-[calc(100%+2rem)] gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:w-full sm:px-0" aria-label="Topics">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => set({ category: c === 'All' ? null : c })} aria-pressed={category === c}
              className={clsx('press h-9 shrink-0 rounded-full px-3.5 text-[13.5px] font-medium', category === c ? 'bg-white text-black' : 'bg-[#141418] text-[#c4c4cc] ring-1 ring-white/10 hover:text-white')}>{c}</button>
          ))}
        </div>
      </div>

      {error && !data ? <ErrorBox message={error.message} onRetry={reload} /> : null}
      {loading && !data ? (
        <><div className="space-y-3 sm:hidden">{Array.from({ length: 3 }, (_, i) => <MarketTicketSkeleton key={i} />)}</div><div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{Array.from({ length: 6 }, (_, i) => <MarketCardSkeleton key={i} />)}</div></>
      ) : data && data.rows.length === 0 ? (
        <Empty icon={<CloudSun className="size-7" />} title={qParam ? 'Nothing matches that search' : status === 'settled' ? 'Nothing settled yet' : 'No open questions here yet'}
          text={qParam ? 'Try fewer words, or pick another topic.' : 'Be the first. Ask a question and the referee will help you lock fair rules.'}
          action={<LinkButton href="/make">Ask a question</LinkButton>} />
      ) : data ? (
        <>
          <div className="space-y-3 sm:hidden">{data.rows.map((m) => <MarketTicket key={m.id} m={m} now={now} />)}</div>
          <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{data.rows.map((m, i) => <MarketCard key={m.id} m={m} now={now} i={i} />)}</div>
          {pages > 1 ? (
            <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-2">
              <button className="press grid size-11 place-items-center rounded-full border border-line bg-raised disabled:opacity-40" disabled={page <= 1} onClick={() => set({ page: page - 1 })} aria-label="Previous page"><ChevronLeft className="size-5" /></button>
              {Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1).map((p, i, arr) => (
                <span key={p} className="flex items-center gap-2">
                  {i > 0 && p - arr[i - 1] > 1 ? <span className="text-faint" aria-hidden>…</span> : null}
                  <button onClick={() => set({ page: p })} aria-current={p === page ? 'page' : undefined}
                    className={clsx('press num grid size-11 place-items-center rounded-full text-[15px] font-semibold', p === page ? 'bg-ink text-on-accent' : 'border border-line bg-raised')}>{p}</button>
                </span>
              ))}
              <button className="press grid size-11 place-items-center rounded-full border border-line bg-raised disabled:opacity-40" disabled={page >= pages} onClick={() => set({ page: page + 1 })} aria-label="Next page"><ChevronRight className="size-5" /></button>
            </nav>
          ) : null}
          <p className="mt-4 text-center text-[13px] text-muted num">{data.total} {data.total === 1 ? 'question' : 'questions'}</p>
        </>
      ) : null}
    </div>
  );
}

/* Jiro Build hero: framed dark panel, mono kicker, two-line title with an italic violet word, arrow steps,
   violet + dark buttons, "builders building with" logo row; on the right a glowing offer card (here: your USDC (Circle devnet)). */
function JiroHero({ total }: { total?: number }) {
  const { me } = useSession();
  return (
    <section className="jr-panel mb-6 grid grid-cols-1 gap-8 p-5 sm:p-10 lg:grid-cols-[1.35fr_1fr] lg:items-center [&>*]:min-w-0">
      <div>
        <p className="inline-flex rounded-md bg-white/[.06] px-2 py-1 font-mono text-[10.5px] uppercase tracking-[.08em] text-[#c4c4cc]">{total ?? '·'} questions · rules locked · new ones daily</p>
        <h1 className="mt-4 text-[clamp(36px,4.6vw,58px)] font-semibold leading-[1.02] tracking-[-0.035em] text-white">Every question.<br /><span className="text-[#c4b5fd]">Rules locked <em className="font-serif italic">first.</em></span></h1>
        <p className="mt-4 text-[16px] text-[#b4b4bc]">Pick a question → bet Yes or No → get the proof</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/make" className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-gradient-to-b from-[#8b5cf6] to-[#6d28d9] px-5 text-[15px] font-semibold text-white shadow-[0_10px_30px_-10px_#8b5cf6,inset_0_1px_0_rgb(255_255_255/.25)]">Ask a question<ArrowRight className="size-4" glow={false} /></Link>
          <Link href="/how-it-works" className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-white/[.06] px-5 text-[15px] font-medium text-white ring-1 ring-white/15">How it works<ArrowRight className="size-4" glow={false} /></Link>
        </div>
        <p className="mt-8 font-mono text-[10.5px] uppercase tracking-[.1em] text-[#8a8a94]">Every market runs on</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-[#8a8a94]">{[[SolanaMark, 'Solana'], [PollarMark, 'Pollar'], [FirecrawlMark, 'Firecrawl'], [ElevenMark, 'ElevenLabs'], [SupabaseMark, 'Supabase']].map(([M, n]) => { const C = M as typeof SolanaMark; return <span key={n as string} className="inline-flex items-center gap-1.5 text-[14px] font-semibold"><C className="size-4" />{n as string}</span>; })}</div>
      </div>
      <div className="rounded-[22px] bg-[#121216] p-5 ring-1 ring-white/10 shadow-[0_0_80px_-30px_#8b5cf6] sm:p-6">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/[.06] px-3 py-1 text-[12px] text-[#e4e4e7] ring-1 ring-white/10"><i className="size-1.5 rounded-full bg-[#ef4444]" />USDC (Circle devnet) · no real funds</p>
        <div className="mt-4 flex items-center gap-3"><p className="rotate-[-3deg] rounded-[10px] bg-[#ef4444] px-3 py-1 font-[family-name:var(--font-archivo)] text-[30px] font-extrabold italic text-white shadow-[0_0_30px_-6px_#ef4444]">0 FEES</p><Gift className="size-8 text-white" style={{ ['--icon-accent' as string]: '#ef4444' }} /></div>
        <p className="mt-4 text-[15px] text-[#d4d4d8]">{me ? 'Your balance' : 'Starting balance'}</p>
        <p className="num mt-1 text-[48px] font-semibold leading-none tracking-[-0.03em] text-white">${me ? money(me.balance) : '2'}</p>
        <p className="mt-1 text-[13px] text-[#8a8a94]">USDC (Circle devnet) on Solana devnet</p>
        <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-[14px] text-[#d4d4d8]">{['Rules locked before any bet', 'Three referees must quote', 'Unclear means refund', 'Receipt on Solana'].map((t) => <li key={t} className="flex items-center gap-2.5"><Check className="size-4 text-[#a78bfa]" />{t}</li>)}</ul>
        <Link href={me ? '/bets' : '/login'} className="mt-6 flex h-12 items-center justify-between rounded-full bg-gradient-to-b from-white to-[#dcd8f0] pl-5 pr-1.5 text-[15px] font-semibold text-black">{me ? 'See my bets' : 'Get 2 USDC to start'}<span className="grid size-9 place-items-center rounded-full bg-black text-white"><ArrowRight className="size-4" glow={false} /></span></Link>
      </div>
    </section>
  );
}

/* Phones: the copper-glass stage from the market page (Henry's pick), not a squeezed Jiro panel. */
function PhoneHero({ total, status }: { total?: number; status: string }) {
  const { me } = useSession();
  return (
    <section className="copper on-art relative -mx-1 mb-4 overflow-hidden rounded-[26px] p-4 text-white sm:hidden">
      <span className="tk-shade pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative flex items-center gap-2">
        <span className="inline-flex h-8 items-center gap-2 rounded-full bg-black/25 pl-1 pr-3 text-[12.5px] ring-1 ring-white/15 backdrop-blur"><span className="rounded-full bg-white/15 px-2 py-0.5 num">{total ?? '·'}</span>{status === 'settled' ? 'settled' : status === 'closing' ? 'deciding' : 'open'} · rules locked</span>
        <Link href={me ? '/me' : '/login'} className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-black/25 px-3 text-[12.5px] ring-1 ring-white/15 backdrop-blur"><span className="num font-semibold">${me ? money(me.balance) : '2'}</span><span className="text-white/70">{me ? 'USDC' : 'to start'}</span></Link>
      </div>
      <h1 className="relative mt-5 text-[34px] font-medium leading-[1.04] tracking-[-0.035em]">Every question.<br /><span className="text-white/60">Rules locked first.</span></h1>
      <p className="relative mt-2.5 text-[14.5px] text-white/80">Pick a question, bet Yes or No, get the proof.</p>
      <div className="relative mt-5 grid grid-cols-[1fr_auto] gap-2">
        <Link href="/make" className="inline-flex h-12 items-center justify-between rounded-full bg-white pl-5 pr-1.5 text-[15px] font-semibold text-black">Ask a question<span className="grid size-9 place-items-center rounded-full bg-black text-white"><PlusCircle className="size-[18px]" glow={false} /></span></Link>
        <Link href="/how-it-works" className="inline-flex h-12 items-center rounded-full bg-black/25 px-4 text-[14.5px] font-medium ring-1 ring-white/20 backdrop-blur">How it works</Link>
      </div>
      <div className="frost relative mt-4 grid grid-cols-3 gap-1 rounded-[20px] p-2">
        {([[Lock, 'Rules locked'], [Scale, '3 referees'], [Receipt, 'Solana receipt']] as const).map(([Ic, t]) => <div key={t} className="flex flex-col items-center gap-1.5 py-1.5"><IconTile className="!size-9 !rounded-[12px] [&>svg]:!size-[17px]"><Ic /></IconTile><span className="text-[11.5px] font-medium text-white/90">{t}</span></div>)}
      </div>
    </section>
  );
}
