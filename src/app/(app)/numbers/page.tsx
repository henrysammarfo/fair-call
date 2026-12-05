'use client';
import Link from 'next/link';
import { useState } from 'react';
import clsx from 'clsx';
import { ArrowUpRight, ChevronDown, Lock, Search, ScrollText, ShieldCheck, Ticket as TicketIcon } from '@/components/icons';
import { LogoMark } from '@/components/Logo';
import { SITE } from '@/components/site/brands';
import { Button, Empty, ErrorBox } from '@/components/ui';
import { MorphButton, type MorphState } from '@/components/motion';
import { money, useApi } from '@/lib/client/api';
import { explorer, type Ticket } from '@/lib/client/types';

/* Fair Call's /proof page (GitHub repository layout from woodxbt's capture: breadcrumb + Public badge, tab bar with counters,
   toolbar, latest-commit bar, file list, README card, About sidebar), fed by Ticket's live numbers and finished tickets. */
type N = { accounts: number; walletAccounts: number; stakers: number; stakes: number; volumeMicro: string; houseSeeds: number; houseSeedMicro: string; tickets: Record<string, number>; payouts: number; payoutMicro: string; at: string };
const mid = (s: string, n = 6) => (s.length > n * 2 + 1 ? `${s.slice(0, n)}…${s.slice(-n)}` : s);
const DONE = ['resolved', 'settled', 'voided', 'refunding'];

function Copy({ text }: { text: string }) {
  const [st, setSt] = useState<MorphState>('idle');
  return (
    <MorphButton state={st} tone="ink" className="h-8 rounded-full px-3 text-[12px] !bg-raised !text-ink-2" labels={{ idle: 'Copy', loading: 'Copy', done: '✓ Copied' }}
      onClick={async () => { try { await navigator.clipboard.writeText(text); setSt('done'); setTimeout(() => setSt('idle'), 1500); } catch { /* clipboard blocked */ } }} />
  );
}

function Row({ t }: { t: Ticket }) {
  const sig = t.sigs.settle ?? t.sigs.resolve ?? t.sigs.void;
  const word = t.outcome === 'yes' ? 'YES' : t.outcome === 'no' ? 'NO' : 'REFUND';
  const tone = t.outcome === 'yes' ? 'text-[#1a7f37]' : t.outcome === 'no' ? 'text-[#cf222e]' : 'text-[#9a6700]';
  return (
    <li className="border-t border-[var(--gh-line)] first:border-t-0">
      <div className="grid grid-cols-[20px_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1.5 px-4 py-3 lg:items-center lg:py-2.5 hover:bg-[var(--gh-bg)] lg:grid-cols-[20px_minmax(0,1.5fr)_minmax(0,1.2fr)_minmax(0,.9fr)_90px]">
        <svg viewBox="0 0 16 16" className="mt-0.5 size-4 text-[#54aeff] lg:mt-0" aria-hidden><path fill="currentColor" d="M1.75 1A1.75 1.75 0 0 0 0 2.75v10.5C0 14.216.784 15 1.75 15h12.5A1.75 1.75 0 0 0 16 13.25v-8.5A1.75 1.75 0 0 0 14.25 3H7.5a.25.25 0 0 1-.2-.1l-.9-1.2C6.07 1.26 5.55 1 5 1H1.75Z" /></svg>
        <Link href={`/now/${t.slug}`} className="line-clamp-2 min-w-0 text-[14.5px] font-medium leading-snug text-[#1f2328] hover:text-[#0969da] hover:underline lg:truncate lg:font-normal" title={t.title}>{t.title}</Link>
        <p className="col-start-2 row-start-2 line-clamp-2 min-w-0 text-[13.5px] leading-snug text-[#59636e] lg:truncate lg:col-start-auto lg:row-start-auto"><b className={clsx('mr-1.5 font-semibold', tone)}>{word}</b>{t.observed ?? t.category}</p>
        <div className="col-start-2 row-start-3 flex min-w-0 items-center gap-1.5 lg:col-start-auto lg:row-start-auto">
          {sig ? <><span className="truncate font-mono text-[12px] text-[#59636e]" title={sig}>{mid(sig)}</span><Copy text={sig} /><a href={explorer('tx', sig)} target="_blank" rel="noreferrer noopener" aria-label="Open on Solana explorer" className="grid size-7 shrink-0 place-items-center rounded-md text-[#59636e] hover:bg-black/5 hover:text-[#0969da]"><ArrowUpRight className="size-4" glow={false} /></a></> : <span className="font-mono text-[12px] text-[#8c959f]">no tx yet</span>}
          {t.sigs.create ? <a href={explorer('tx', t.sigs.create)} target="_blank" rel="noreferrer noopener" className="hidden items-center gap-1 font-mono text-[11.5px] text-[#59636e] hover:text-[#0969da] xl:inline-flex" title={`Rule fingerprint ${t.ruleHash}`}><Lock className="size-3" glow={false} />{mid(t.ruleHash, 4)}</a> : null}
        </div>
        <span className="col-start-3 row-span-3 row-start-1 hidden text-right text-[13px] text-[#59636e] sm:inline lg:col-start-auto lg:row-span-1 lg:row-start-auto">{new Date(t.resolvesAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</span>
      </div>
    </li>
  );
}

export default function Numbers() {
  const { data: n } = useApi<N>('/api/numbers', { refreshMs: 30000 });
  const { data, error, loading, reload } = useApi<{ tickets: Ticket[] }>('/api/tickets', { refreshMs: 30000 });
  const [q, setQ] = useState('');
  const done = (data?.tickets ?? []).filter((t) => DONE.includes(t.status)).sort((a, b) => +new Date(b.resolvesAt) - +new Date(a.resolvesAt));
  const rows = done.filter((t) => !q || t.title.toLowerCase().includes(q.toLowerCase()));
  const last = done[0];
  const tk = n?.tickets ?? {};
  const cells: [string, string][] = n ? [
    ['Accounts', String(n.accounts)], ['Signed in with Solflare', String(n.walletAccounts)], ['People who staked', String(n.stakers)], ['Stakes', String(n.stakes)],
    ['Staked by people', '$' + money(n.volumeMicro)], ['Paid out or refunded', '$' + money(n.payoutMicro)],
  ] : [];
  return (
    <div className="-mt-2 text-[#1f2328]">
      <div className="-mx-4 border-b border-[var(--gh-line)] px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 py-3">
          <TicketIcon className="size-4 text-[#59636e]" glow={false} />
          <span className="text-[16px] text-[#0969da]">Ticket</span><span className="text-[#59636e]">/</span><h1 className="text-[16px] font-semibold text-[#0969da]">numbers</h1>
          <span className="rounded-full border border-[var(--gh-line)] px-2 text-[12px] font-medium text-[#59636e]">Public</span>
          <div className="ml-auto flex gap-2">
            <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--gh-line)] bg-[var(--gh-bg)] px-3 text-[12.5px] font-medium hover:bg-[#eff2f5]"><ArrowUpRight className="size-3.5" glow={false} />Explorer</a>
            <a href={SITE.github} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--gh-line)] bg-[var(--gh-bg)] px-3 text-[12.5px] font-medium hover:bg-[#eff2f5]">Code<span className="rounded-full bg-[#818b981f] px-1.5 text-[11px]">open</span></a>
          </div>
        </div>
        <nav className="-mb-px flex gap-1 overflow-x-auto text-[14px]" aria-label="Ticket counts">
          {[['Settled', tk.settled, true], ['Open', tk.open, false], ['Refunded', tk.voided, false]].map(([l, c, on]) => (
            <span key={l as string} className={clsx('inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-2', on ? 'border-[#fd8c73] font-semibold' : 'border-transparent text-[#59636e]')}>{l as string}<span className="rounded-full bg-[#818b981f] px-1.5 text-[12px]">{n ? String(c ?? 0) : '·'}</span></span>
          ))}
        </nav>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_296px]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--gh-line)] bg-[var(--gh-bg)] px-3 text-[13px] font-medium">devnet<ChevronDown className="size-3.5" /></span>
            <span className="text-[13px] text-[#59636e]"><b className="text-[#1f2328]">{done.length}</b> finished · <b className="text-[#1f2328]">{n ? n.stakes : '·'}</b> stakes</span>
            <label className="ml-auto flex h-8 w-full items-center gap-2 rounded-md border border-[var(--gh-line)] px-2.5 sm:w-56"><Search className="size-3.5 text-[#59636e]" glow={false} /><span className="sr-only">Find a ticket</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Go to ticket" className="w-full bg-transparent text-[13px] outline-none placeholder:text-[#8c959f]" /></label>
          </div>
          <div className="overflow-hidden rounded-md border border-[var(--gh-line)]">
            <div className="flex items-center gap-2 border-b border-[var(--gh-line)] bg-[var(--gh-bg)] px-4 py-2.5 text-[13px]">
              <LogoMark className="size-5" />
              <b className="shrink-0">keeper</b>
              <span className="min-w-0 flex-1 truncate text-[#59636e]">{last ? `settled “${last.title}”` : 'waiting for the first result'}</span>
              <span className="ml-auto shrink-0 font-mono text-[12px] text-[#59636e]">{last?.sigs.settle ? last.sigs.settle.slice(0, 7) : ''}</span>
            </div>
            {error && !data ? <div className="p-4"><ErrorBox message={error.message} onRetry={reload} /></div> : loading && !data ? (
              <div className="divide-y divide-[var(--gh-line)]">{[0, 1, 2, 3].map((i) => <div key={i} className="flex gap-3 px-4 py-3" aria-hidden><div className="skeleton size-4" /><div className="skeleton h-4 flex-1" /></div>)}</div>
            ) : !rows.length ? (
              <div className="p-6"><Empty icon={<TicketIcon className="size-7" />} title={q ? 'No ticket matches' : 'No results yet'} text="When a ticket gets its result, its receipts appear here." action={<Button variant="ghost" onClick={reload}>Check again</Button>} /></div>
            ) : <ol>{rows.map((t) => <Row key={t.slug} t={t} />)}</ol>}
          </div>
          <div className="mt-6 overflow-hidden rounded-md border border-[var(--gh-line)]">
            <p className="flex items-center gap-2 border-b border-[var(--gh-line)] px-4 py-2.5 text-[13.5px] font-semibold"><ScrollText className="size-4" glow={false} />README · live numbers</p>
            <div className="grid grid-cols-2 sm:grid-cols-3">
              {(n ? cells : Array.from({ length: 6 }, () => ['·', '·'] as [string, string])).map(([k, v], i) => (
                <div key={i} className="border-b border-r border-[var(--gh-line)] p-4"><p className="text-[12.5px] text-[#59636e]">{k}</p><p className="num mt-1 text-[24px] font-semibold leading-none">{v}</p></div>
              ))}
            </div>
            <p className="px-4 py-3 text-[12.5px] text-[#59636e]">Live from our database and Solana devnet. Our own test accounts and the house seeds ({n ? `${n.houseSeeds} stakes, $${money(n.houseSeedMicro)}` : '…'}) are left out of every number.{n ? ` Updated ${new Date(n.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })} UTC.` : ''}</p>
          </div>
        </div>
        <aside className="min-w-0">
          <h2 className="text-[16px] font-semibold">About</h2>
          <p className="mt-3 text-[15px] leading-[1.5]">Every finished Ticket, with its result, its Solana receipt and the locked rule fingerprint. Check them yourself.</p>
          <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-1.5 text-[14px] font-semibold text-[#0969da] hover:underline"><Lock className="size-4" glow={false} />{mid(SITE.program, 6)}</a>
          <div className="mt-4 flex flex-wrap gap-1.5">{['solana', 'devnet', 'pm-amm', 'pyth', 'fingerprints', 'refund-if-no-result', 'receipts'].map((t) => <span key={t} className="rounded-full bg-[#ddf4ff] px-2.5 py-0.5 text-[12px] font-medium text-[#0969da]">{t}</span>)}</div>
          <ul className="mt-5 space-y-2.5 text-[14px] text-[#59636e]">
            {[[ScrollText, 'Readme'], [Lock, `${n ? Object.values(tk).reduce((a, b) => a + b, 0) : "·"} rule locks`], [ShieldCheck, `${n ? tk.settled ?? 0 : '·'} settled`], [TicketIcon, `${n ? n.stakers : '·'} people staked`]].map(([Ic, t]) => { const C = Ic as typeof Lock; return <li key={t as string} className="flex items-center gap-2"><C className="size-4" glow={false} />{t as string}</li>; })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
