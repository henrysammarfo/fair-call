'use client';
import { useLive } from '@/lib/client/live';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Sparkles, Trophy, Check, Loader2, Share2 } from 'lucide-react';
import { StatusPill } from '@/components/MarketCard';
import { RuleCardView } from '@/components/market/RuleCardView';
import { TradePanel } from '@/components/market/TradePanel';
import { VerdictView } from '@/components/market/VerdictView';
import { Button, ErrorBox, Roll, Skeleton, useNow, Empty, LinkButton, Pill } from '@/components/ui';
import { CatTile } from '@/components/Brand';
import { PriceChart } from '@/components/market/PriceChart';
import { useToast } from '@/components/Toast';
import { Sheet } from '@/components/Sheet';
import { api, money, pct, useApi } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import type { MarketDetail, Position } from '@/lib/client/types';
import { SearchX } from 'lucide-react';

const STEPS = ['Reading the source pages', 'Three referees answer on their own', 'Checking every quote against the pages', 'Writing the verdict to Solana'];

function Deciding() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => Math.min(x + 1, STEPS.length - 1)), 6000); return () => clearInterval(t); }, []);
  return (
    <div className="card p-5 sm:p-6" role="status" aria-live="polite">
      <div className="mb-4 flex items-center gap-3"><Sparkles className="size-6 text-accent" aria-hidden /><h2 className="text-[18px] font-semibold">The referee is working</h2></div>
      <ol className="space-y-3">
        {STEPS.map((s, j) => (
          <li key={s} className="flex items-center gap-3 text-[15px]">
            <span className={`grid size-7 place-items-center rounded-full ${j < i ? 'bg-yes text-on-accent' : j === i ? 'bg-accent-soft text-accent' : 'bg-sky-50 text-faint'}`}>
              {j < i ? <Check className="size-4" /> : j === i ? <Loader2 className="size-4 animate-spin" /> : <span className="num text-[12px]">{j + 1}</span>}
            </span>
            <span className={j <= i ? 'text-ink' : 'text-muted'}>{s}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[13px] text-muted">This usually takes under a minute.</p>
    </div>
  );
}

export function MarketView({ slug }: { slug: string }) {
  const { data, error, loading, reload } = useApi<MarketDetail>(`/api/markets/${slug}`, { refreshMs: 15000 });
  const { me, reload: reloadMe } = useSession();
  const pos = useApi<{ positions: Position[] }>(me ? '/api/positions' : null);
  useLive(`market:${slug}`, () => { reload(); });
  const toast = useToast();
  const now = useNow(5000);
  const [deciding, setDeciding] = useState(false);
  const [collecting, setCollecting] = useState(false);
  const [sheet, setSheet] = useState<'' | 'yes' | 'no'>('');

  if (error && !data) return error.status === 404
    ? <Empty icon={<SearchX className="size-7" />} title="We cannot find that question" text="It may have been mistyped. Browse the open questions instead." action={<LinkButton href="/markets">See markets</LinkButton>} />
    : <ErrorBox message={error.message} onRetry={reload} />;
  if (loading || !data) return (
    <div className="grid gap-5 lg:grid-cols-[1fr_380px]" aria-busy="true">
      <div className="space-y-5"><Skeleton className="h-6 w-40" /><Skeleton className="h-10 w-full" /><Skeleton className="h-56 w-full rounded-[24px]" /><Skeleton className="h-72 w-full rounded-[24px]" /></div>
      <Skeleton className="h-96 w-full rounded-[24px]" />
    </div>
  );

  const { market: m, verdict: v, history, links } = data;
  const closed = new Date(m.deadline).getTime() <= now;
  const myPos = pos.data?.positions.find((p) => p.market.id === m.id);
  const winShares = myPos && m.outcome ? Number(m.outcome === 'yes' ? myPos.yes : myPos.no) : 0;
  const running = deciding || m.status === 'deciding' || v?.status === 'running';

  async function askReferee() {
    setDeciding(true);
    try { const r = await api<{ status: string }>(`/api/markets/${slug}/decide`, { method: 'POST' }); if (r.status === 'review') toast('The referees did not agree, so everyone got their money back.', 'bad'); }
    catch (e) { toast((e as Error).message, 'bad'); }
    finally { await reload(); setDeciding(false); }
  }
  async function collect() {
    setCollecting(true);
    try { const r = await api<{ amount: string }>(`/api/markets/${slug}/collect`, { method: 'POST' }); toast(`You collected $${money(r.amount)}`); await Promise.all([pos.reload(), reloadMe()]); }
    catch (e) { toast((e as Error).message, 'bad'); } finally { setCollecting(false); }
  }
  async function share() {
    const url = location.href;
    try { if (navigator.share) await navigator.share({ title: m.question, url }); else { await navigator.clipboard.writeText(url); toast('Link copied'); } } catch {}
  }

  const panel = (side: 'yes' | 'no') => (
          <>
            {m.status === 'settled' ? (
              winShares > 0 && !myPos?.claimed ? (
                <div className="text-center">
                  <Trophy className="mx-auto mb-3 size-10 text-yes" aria-hidden />
                  <h2 className="text-[20px] font-semibold">You called it</h2>
                  <p className="mb-5 mt-1 text-[15px] text-muted">Collect <span className="num font-semibold text-ink">${money(winShares)}</span> into your balance.</p>
                  <Button size="lg" full busy={collecting} onClick={collect}>Collect my winnings</Button>
                </div>
              ) : myPos?.claimed ? (
                <div className="text-center"><Check className="mx-auto mb-2 size-9 text-yes" aria-hidden /><h2 className="text-[18px] font-semibold">Collected <span className="num">${money(myPos.claimed.amount)}</span></h2><p className="mt-1 text-[15px] text-muted">It is in your balance.</p></div>
              ) : (
                <div className="text-center"><h2 className="text-[18px] font-semibold">This question is settled</h2><p className="mb-4 mt-1 text-[15px] text-muted">Betting is closed. Find another one to call.</p><LinkButton href="/markets" variant="soft">See open questions</LinkButton></div>
              )
            ) : closed ? (
              <div className="text-center">
                <h2 className="text-[18px] font-semibold">{running ? 'Verdict on the way' : m.status === 'review' ? 'Everyone was refunded' : 'Time is up'}</h2>
                <p className="mb-5 mt-1 text-[15px] leading-relaxed text-muted">{m.status === 'review' ? 'The referees did not agree with checked quotes, so nobody won. Everyone got back what they put in.' : 'Betting has closed. Anyone can ask the referee to decide now.'}</p>
                {m.status !== 'review' ? <Button size="lg" full busy={running} onClick={askReferee}>{running ? 'Deciding' : 'Ask the referee'}</Button> : null}
              </div>
            ) : (
              <TradePanel m={m} pos={myPos} initialSide={side} onDone={async () => { await Promise.all([reload(), pos.reload()]); setSheet(''); }} />
            )}
          </>
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Link href="/markets" className="press -ml-2 inline-flex h-11 items-center gap-1.5 rounded-full px-2 text-[15px] font-medium text-muted hover:text-ink"><ArrowLeft className="size-5" aria-hidden />Markets</Link>
        <button onClick={share} className="press grid size-11 place-items-center rounded-full text-muted hover:bg-raised" aria-label="Share this question"><Share2 className="size-5" /></button>
      </div>
      <div className="mb-6 flex items-start gap-4">
        <CatTile category={m.category} size={64} className="hidden sm:block" />
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2"><CatTile category={m.category} size={28} className="sm:hidden" /><span className="text-[13px] font-semibold text-muted">{m.category}</span>{m.is_example ? <Pill tone="accent">Example</Pill> : null}<StatusPill m={m} now={now} /></div>
          <h1 className="display break-anywhere max-w-3xl text-[26px] font-semibold leading-[1.12] sm:text-[36px]">{m.question}</h1>
        </div>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 space-y-5">
          {m.status !== 'settled' ? (
            <section className="card p-5 sm:p-6" aria-label="Chance">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-[13px] font-medium text-muted"><span className="live-dot" aria-hidden />Live chance of Yes</p>
                  <p className="display mt-1 text-[48px] font-semibold leading-none text-yes"><Roll value={`${pct(m.price_yes_bps)}%`} /></p>
                </div>
                <dl className="num grid grid-cols-2 gap-x-6 gap-y-1 text-right text-[13px]">
                  <dt className="text-muted">Volume</dt><dd className="font-semibold">${money(m.volume_micro)}</dd>
                  <dt className="text-muted">People</dt><dd className="font-semibold">{m.traders}</dd>
                </dl>
              </div>
              <PriceChart history={history} createdAt={m.created_at} current={m.price_yes_bps} />
            </section>
          ) : null}

          <AnimatePresence mode="wait">
            {running ? <motion.div key="run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Deciding /></motion.div>
              : v && (v.status === 'decided' || v.status === 'review') ? <motion.div key="v" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><VerdictView v={v} links={links} /></motion.div>
              : null}
          </AnimatePresence>

          <RuleCardView r={m} lockLink={links.lock} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="card card-glow hidden p-5 lg:block">{panel('yes')}</div>
          {myPos && (Number(myPos.yes) > 0 || Number(myPos.no) > 0) && m.status !== 'settled' ? (
            <div className="card p-5 text-[15px]">
              <h2 className="mb-2 font-semibold">Your position</h2>
              {Number(myPos.yes) > 0 ? <p className="flex justify-between"><span className="text-yes">Yes shares</span><span className="num font-medium">{money(myPos.yes)}</span></p> : null}
              {Number(myPos.no) > 0 ? <p className="flex justify-between"><span className="text-no">No shares</span><span className="num font-medium">{money(myPos.no)}</span></p> : null}
              <p className="mt-1 flex justify-between text-muted"><span>You put in</span><span className="num">${money(myPos.paid)}</span></p>
            </div>
          ) : null}
        </aside>
      </div>
      {/* Phone action bar: the main action stays one tap away */}
      <div className="glass-solid fixed inset-x-0 bottom-[calc(max(env(safe-area-inset-bottom),10px)+59px)] z-40 border-t border-line/70 px-4 pb-1 pt-2.5 lg:hidden">
        {m.status === 'open' && !closed ? (
          <div className="mx-auto grid max-w-lg grid-cols-2 gap-2">
            <button onClick={() => setSheet('yes')} className="press h-12 rounded-2xl bg-yes text-[16px] font-semibold text-on-accent">Bet Yes <span className="num opacity-80">{pct(m.price_yes_bps)}%</span></button>
            <button onClick={() => setSheet('no')} className="press h-12 rounded-2xl bg-no text-[16px] font-semibold text-on-accent">Bet No <span className="num opacity-80">{100 - pct(m.price_yes_bps)}%</span></button>
          </div>
        ) : (m.status !== 'settled' && m.status !== 'review') || (winShares > 0 && !myPos?.claimed) ? (
          <div className="mx-auto max-w-lg">
            {m.status === 'settled' ? <Button full busy={collecting} onClick={collect}>Collect ${money(winShares)}</Button> : <Button full busy={running} onClick={askReferee}>{running ? 'Deciding' : 'Ask the referee'}</Button>}
          </div>
        ) : null}
      </div>
      <Sheet open={!!sheet} onClose={() => setSheet('')} title={m.question}>{sheet ? panel(sheet) : null}</Sheet>
      <div className="h-20 lg:hidden" aria-hidden />
    </div>
  );
}
