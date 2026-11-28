'use client';
import { useLive } from '@/lib/client/live';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { Search, ChevronLeft, ChevronRight, CloudSun } from 'lucide-react';
import { PageTitle } from '@/components/AppShell';
import { MarketCard, MarketCardSkeleton } from '@/components/MarketCard';
import { Empty, ErrorBox, LinkButton, useNow } from '@/components/ui';
import { useApi } from '@/lib/client/api';
import { CATEGORIES, type MarketList } from '@/lib/client/types';

const VIEWS = [{ id: 'open', label: 'Open' }, { id: 'closing', label: 'Waiting for verdict' }, { id: 'settled', label: 'Settled' }];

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
      <PageTitle title="Markets" sub="Questions people are betting on, with rules locked before anyone bets." right={<span className="hidden sm:block"><LinkButton href="/make" size="sm" variant="dark">Ask a question</LinkButton></span>} />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div role="tablist" aria-label="Show" className="flex w-full gap-1 overflow-x-auto rounded-full bg-raised p-1 lg:w-auto">
          {VIEWS.map((v) => (
            <button key={v.id} role="tab" aria-selected={status === v.id} onClick={() => set({ status: v.id === 'open' ? null : v.id })}
              className={clsx('press h-10 flex-1 whitespace-nowrap rounded-full px-4 text-[15px] font-semibold lg:flex-none', status === v.id ? 'bg-ink text-on-accent' : 'text-muted hover:text-ink')}>{v.label}</button>
          ))}
        </div>
        <label className="relative flex-1 lg:max-w-sm lg:ml-auto">
          <span className="sr-only">Search questions</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-faint" aria-hidden />
          <input value={qText} onChange={(e) => setQText(e.target.value)} placeholder="Search questions"
            className="h-12 w-full rounded-full border border-line bg-raised pl-12 pr-4 text-[16px] outline-none placeholder:text-faint focus:border-accent/50" />
        </label>
      </div>
      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Topics">
        {CATEGORIES.map((c) => (
          <button key={c} onClick={() => set({ category: c === 'All' ? null : c })} aria-pressed={category === c}
            className={clsx('press h-10 shrink-0 rounded-full border px-4 text-[15px] font-medium', category === c ? 'border-accent/30 bg-accent-soft text-accent-ink' : 'border-line bg-raised text-ink-2 hover:bg-well')}>{c}</button>
        ))}
      </div>

      {error && !data ? <ErrorBox message={error.message} onRetry={reload} /> : null}
      {loading && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{Array.from({ length: 6 }, (_, i) => <MarketCardSkeleton key={i} />)}</div>
      ) : data && data.rows.length === 0 ? (
        <Empty icon={<CloudSun className="size-7" />} title={qParam ? 'Nothing matches that search' : status === 'settled' ? 'Nothing settled yet' : 'No open questions here yet'}
          text={qParam ? 'Try fewer words, or pick another topic.' : 'Be the first. Ask a question and the referee will help you lock fair rules.'}
          action={<LinkButton href="/make">Ask a question</LinkButton>} />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{data.rows.map((m, i) => <MarketCard key={m.id} m={m} now={now} i={i} />)}</div>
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
