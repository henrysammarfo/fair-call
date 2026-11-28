'use client';
import { useLive } from '@/lib/client/live';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Trophy, Check, Share2 } from '@/components/icons';
import { RefereeCircuit, type CircuitData } from '@/components/circuit/RefereeCircuit';
import { RollingNumber } from '@/components/motion';
import { StatusPill } from '@/components/MarketCard';
import { RuleCardView } from '@/components/market/RuleCardView';
import { TradePanel } from '@/components/market/TradePanel';
import { VerdictView } from '@/components/market/VerdictView';
import { Button, ErrorBox, Roll, Skeleton, useNow, Empty, LinkButton, Pill } from '@/components/ui';
import { PriceChart } from '@/components/market/PriceChart';
import { useToast } from '@/components/Toast';
import { Sheet } from '@/components/Sheet';
import { api, money, pct, useApi } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import type { MarketDetail, Position } from '@/lib/client/types';
import { SearchX } from '@/components/icons';

const NARRATION = ['Reading the source pages…', 'Three referees are answering on their own…', 'Checking every quote against the pages…', 'Writing the verdict to our Solana program…'];

/** While the referees work: the circuit in working mode, with a plain narration line. */
function Deciding({ sources }: { sources: { name: string; url: string }[] }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => Math.min(x + 1, NARRATION.length - 1)), 7000); return () => clearInterval(t); }, []);
  const data: CircuitData = {
    sources: sources.map((x) => ({ title: x.name })),
    referees: ['A', 'B', 'C'].map((l) => ({ name: `Referee ${l}`, vote: 'unclear' as const, found: false })),
    outcome: 'refund', agree: 0, receipt: null,
  };
  return (
    <section className="card p-5 sm:p-6" role="status" aria-live="polite">
      <p className="eyebrow">Referee at work</p>
      <h2 className="mt-2 text-[20px] font-semibold tracking-[-0.02em]">{NARRATION[i]}</h2>
      <p className="mt-1 text-[13.5px] text-muted">This usually takes under a minute. You can leave this page; the result will be here.</p>
      <div className="mt-6"><RefereeCircuit data={data} mode="live" stage={[1, 2, 2, 2][i]} label="The referees are working" /></div>
    </section>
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
  const final = m.status === 'settled' || m.status === 'review';
  const dayAgo = history.filter((h) => new Date(h.t).getTime() <= Date.now() - 86400e3).pop() ?? history[0];
  const delta = dayAgo ? pct(m.price_yes_bps) - Math.round(dayAgo.p / 100) : null;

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
                <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-[16px] font-semibold">This question is settled</h2><p className="mt-0.5 text-[14px] text-muted">Betting is closed. Find another one to call.</p></div><LinkButton href="/markets" variant="soft">See open questions</LinkButton></div>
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
      {/* beUI Pro hero: copper gradient stage, pill kicker, two-tone title, white + outline buttons, avatars line; frosted agent panel on the right holds the bet ticket. */}
      <section className="be-hero relative -mx-1 mb-6 overflow-hidden rounded-[22px] p-4 text-white sm:p-8 lg:p-10">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/markets" className="press -ml-1 inline-flex h-10 items-center gap-1.5 rounded-full bg-black/20 px-3 text-[14px] font-medium backdrop-blur hover:bg-black/30"><ArrowLeft className="size-4" glow={false} aria-hidden />Markets</Link>
          <button onClick={share} className="press grid size-10 place-items-center rounded-full bg-black/20 backdrop-blur hover:bg-black/30" aria-label="Share this question"><Share2 className="size-[18px]" /></button>
        </div>
        <div className={final ? 'grid grid-cols-1 gap-8 [&>*]:min-w-0' : 'grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_400px] [&>*]:min-w-0'}>
          <div>
            <p className="inline-flex h-8 items-center gap-2 rounded-full bg-black/25 pl-1.5 pr-3 text-[12.5px] ring-1 ring-white/15 backdrop-blur"><span className="rounded-full bg-white/15 px-2 py-0.5">{m.category}</span>{closed ? 'Ended' : 'Ends'} {new Date(m.deadline).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })} GMT</p>
            <h1 className="break-anywhere mt-5 text-[clamp(30px,4vw,50px)] font-medium leading-[1.05] tracking-[-0.035em]">{(() => { const w = m.question.split(' '); const h = Math.ceil(w.length / 2); return <>{w.slice(0, h).join(' ')} <span className="text-white/60">{w.slice(h).join(' ')}</span></>; })()}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-2">{m.is_example ? <Pill tone="accent">Example</Pill> : null}<StatusPill m={m} now={now} /></div>
            <div className="mt-6 flex items-center gap-3 text-[13.5px] text-white/85"><span className="flex -space-x-2">{['#f59e0b', '#fb7185', '#a78bfa', '#4ade80'].slice(0, Math.max(1, Math.min(4, m.traders))).map((c) => <i key={c} className="size-7 rounded-full ring-2 ring-[#b2482a]" style={{ background: c }} />)}</span><span className="num">{m.traders} {m.traders === 1 ? 'person' : 'people'} · ${money(m.volume_micro)} in play · rules locked on Solana</span></div>
          </div>
          <div className={final ? 'be-frost rounded-[18px] p-5 text-white' : 'be-frost hidden rounded-[18px] p-5 text-white lg:block'}>
            <div className="mb-4 flex items-center gap-1 text-[12.5px]"><span className="rounded-full bg-white px-3 py-1 font-medium text-black">Bet</span><span className="rounded-full px-3 py-1 text-white/75">Rules below</span><span className="ml-auto text-white/70">No fees</span></div>
            {panel('yes')}
          </div>
        </div>
      </section>
      <div className={final ? 'grid gap-5' : 'grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]'}>
        <div className="min-w-0 space-y-5">
          {m.status !== 'settled' ? (
            <section className="card p-5 sm:p-6" aria-label="Chance">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow flex items-center gap-2"><span className="live-dot" aria-hidden />Chance of Yes</p>
                  <div className="mt-2 flex items-center gap-3">
                    <p className="display text-[56px] font-semibold leading-none tracking-[-0.04em]"><RollingNumber value={pct(m.price_yes_bps)} />%</p>
                    {delta !== null && delta !== 0 ? <span className={`num rounded-full px-2 py-1 font-mono text-[12px] ${delta > 0 ? 'bg-yes-soft text-yes' : 'bg-no-soft text-no'}`}>{delta > 0 ? '▲' : '▼'} {Math.abs(delta)} {Math.abs(delta) === 1 ? 'pt' : 'pts'} 24h</span> : null}
                  </div>
                </div>
                <dl className="num grid grid-cols-2 gap-x-6 gap-y-1.5 text-right">
                  <dt className="eyebrow self-center">Volume</dt><dd className="text-[15px] font-semibold">${money(m.volume_micro)}</dd>
                  <dt className="eyebrow self-center">People</dt><dd className="text-[15px] font-semibold">{m.traders}</dd>
                </dl>
              </div>
              <PriceChart history={history} createdAt={m.created_at} current={m.price_yes_bps} />
            </section>
          ) : null}

          <AnimatePresence mode="wait">
            {running ? <motion.div key="run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Deciding sources={m.sources} /></motion.div>
              : v && (v.status === 'decided' || v.status === 'review') ? <motion.div key="v" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><VerdictView v={v} links={links} /></motion.div>
              : null}
          </AnimatePresence>

          <RuleCardView r={m} lockLink={links.lock} />
        </div>

        <aside className={final ? 'hidden' : 'space-y-4 lg:sticky lg:top-24'}>
          {myPos && (Number(myPos.yes) > 0 || Number(myPos.no) > 0) && m.status !== 'settled' ? (
            <div className="card p-5 text-[15px]">
              <h2 className="eyebrow mb-3">Your bets here</h2>
              {Number(myPos.yes) > 0 ? <p className="flex justify-between"><span className="text-yes">On Yes</span><span className="num font-medium">{money(myPos.yes)}</span></p> : null}
              {Number(myPos.no) > 0 ? <p className="flex justify-between"><span className="text-no">On No</span><span className="num font-medium">{money(myPos.no)}</span></p> : null}
              <p className="mt-1 flex justify-between text-muted"><span>You put in</span><span className="num">${money(myPos.paid)}</span></p>
            </div>
          ) : null}
        </aside>
      </div>
      {/* Phone action bar: floats above the tab bar, only when there is something to do */}
      {(m.status === 'open' && !closed) || (m.status !== 'settled' && m.status !== 'review') || (winShares > 0 && !myPos?.claimed) ? (
      <div className="glass squircle fixed inset-x-3 bottom-[calc(max(env(safe-area-inset-bottom),10px)+59px+8px)] z-40 p-2 shadow-[var(--shadow-lift)] [--r-lg:22px] lg:hidden">
        {m.status === 'open' && !closed ? (
          <div className="mx-auto grid max-w-lg grid-cols-2 gap-2">
            <button onClick={() => setSheet('yes')} className="press h-12 rounded-[16px] bg-yes text-[16px] font-semibold text-on-accent">Yes <span className="num opacity-75">{pct(m.price_yes_bps)}%</span></button>
            <button onClick={() => setSheet('no')} className="press h-12 rounded-[16px] bg-no text-[16px] font-semibold text-on-accent">No <span className="num opacity-75">{100 - pct(m.price_yes_bps)}%</span></button>
          </div>
        ) : (m.status !== 'settled' && m.status !== 'review') || (winShares > 0 && !myPos?.claimed) ? (
          <div className="mx-auto max-w-lg">
            {m.status === 'settled' ? <Button full busy={collecting} onClick={collect}>Collect ${money(winShares)}</Button> : <Button full busy={running} onClick={askReferee}>{running ? 'Deciding' : 'Ask the referee'}</Button>}
          </div>
        ) : null}
      </div>
      ) : null}
      <Sheet open={!!sheet} onClose={() => setSheet('')} title={m.question}>{sheet ? panel(sheet) : null}</Sheet>
      <div className="h-28 lg:hidden" aria-hidden />
    </div>
  );
}
