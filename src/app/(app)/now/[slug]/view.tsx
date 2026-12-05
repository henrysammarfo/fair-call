'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Trophy, Check, Share2, SearchX, ExternalLink } from '@/components/icons';
import { RollingNumber } from '@/components/motion';
import { StatusPill } from '@/components/MarketCard';
import { RuleCardView } from '@/components/market/RuleCardView';
import { TradePanel } from '@/components/market/TradePanel';
import { Button, ErrorBox, Skeleton, useNow, Empty, LinkButton, Pill } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { Sheet } from '@/components/Sheet';
import { api, money, pct, useApi } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import { explorer, toMarket, type TicketDetail } from '@/lib/client/types';
import { FaceStack } from '@/components/Face';
import { waitForSolflare, connect, signAndSend } from '@/lib/client/wallet';

const utc = (iso: string) => new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
const LANE: Record<string, string> = { price: 'Pyth price on Solana, checked by our program', official: 'The official page the rule names', combo: 'Both leg tickets, read on chain' };

export function TicketView({ slug }: { slug: string }) {
  const { data, error, loading, reload } = useApi<TicketDetail>(`/api/tickets/${slug}`, { refreshMs: 15000 });
  const { me, reload: reloadMe } = useSession();
  const toast = useToast();
  const now = useNow(5000);
  const [collecting, setCollecting] = useState(false);
  const [sheet, setSheet] = useState<'' | 'yes' | 'no'>('');

  if (error && !data) return error.status === 404
    ? <Empty icon={<SearchX className="size-7" />} title="We cannot find that ticket" text="It may have been mistyped. Browse the open tickets instead." action={<LinkButton href="/now">See tickets</LinkButton>} />
    : <ErrorBox message={error.message} onRetry={reload} />;
  if (loading || !data) return (
    <div className="grid gap-5 lg:grid-cols-[1fr_380px]" aria-busy="true">
      <div className="space-y-5"><Skeleton className="h-6 w-40" /><Skeleton className="h-10 w-full" /><Skeleton className="h-56 w-full rounded-[24px]" /><Skeleton className="h-72 w-full rounded-[24px]" /></div>
      <Skeleton className="h-96 w-full rounded-[24px]" />
    </div>
  );

  const { ticket: t, legs, mine, vault, myStakes = [] } = data;
  const m = toMarket(t);
  const closed = new Date(t.closesAt).getTime() <= now || t.status !== 'open';
  const final = m.status === 'settled' || m.status === 'review';
  const myYes = mine.reduce((a, x) => a + BigInt(x.yes), 0n), myNo = mine.reduce((a, x) => a + BigInt(x.no), 0n);
  const paid = mine.find((x) => x.paid)?.paid ?? null;
  const canCollect = !!mine.length && !paid && !!vault && (vault.settled || (!vault.launched && Date.now() / 1000 >= vault.commitEndTs));
  const won = vault?.settled ? (vault.winningSide === 1 ? myYes : myNo) > 0n : false;
  const seeded = t.houseSeed && t.houseSeed !== '0';

  async function collect() {
    if (!me) return; setCollecting(true);
    try {
      if (me.signsWith === 'solflare') {
        const w = await waitForSolflare(); if (!w) throw new Error('Open Solflare to collect.');
        const acc = await connect(w); const { tx } = await api<{ tx: string }>(`/api/tickets/${slug}/collect-tx`, { method: 'POST', json: {} });
        await signAndSend(w, acc, tx);
      } else await api(`/api/tickets/${slug}/collect`, { method: 'POST', json: {} });
      toast(won ? 'Collected. It is in your balance.' : 'Done. It is in your balance.'); await Promise.all([reload(), reloadMe()]);
    } catch (e) { toast((e as Error).message, 'bad'); } finally { setCollecting(false); }
  }
  async function share() {
    const url = location.href;
    try { if (navigator.share) await navigator.share({ title: t.title, url }); else { await navigator.clipboard.writeText(url); toast('Link copied'); } } catch {}
  }

  const steps: { label: string; receipt: string; sig: string | null; done: boolean; yours?: boolean }[] = [
    { label: 'Rule locked and ticket listed', receipt: 'Rule lock', sig: t.sigs.create, done: !!t.sigs.create },
    { label: 'House seed, $1 each side', receipt: 'House seed', sig: t.sigs.seed, done: !!t.sigs.seed },
    ...myStakes.map((st) => ({
      label: `Your stake on ${st.side === 'yes' ? 'Yes' : 'No'} · $${money(st.amount)}`,
      receipt: 'Your stake', sig: st.sig, done: true, yours: true,
    })),
    { label: 'Staking closed, pool opened', receipt: 'Pool opened', sig: t.sigs.launch, done: !!t.sigs.launch },
    { label: 'Result written by the rule', receipt: 'Result', sig: t.sigs.resolve, done: !!t.sigs.resolve },
    { label: t.status === 'voided' ? 'Voided, refunds open' : 'Settled, winners can collect', receipt: t.status === 'voided' ? 'Refund' : 'Settled', sig: t.sigs.settle ?? t.sigs.void, done: !!(t.sigs.settle || t.sigs.void) },
  ];
  if (paid?.sig) steps.push({ label: paid.kind === 'refund' ? 'Your refund' : 'Your payout', receipt: paid.kind === 'refund' ? 'Your refund' : 'Your payout', sig: paid.sig, done: true, yours: true });

  const panel = (side: 'yes' | 'no') => (
          <>
            {final ? (
              canCollect ? (
                <div className="text-center">
                  <Trophy className="mx-auto mb-3 size-10 text-yes" aria-hidden />
                  <h2 className="text-[20px] font-semibold">{m.status === 'review' ? 'Your stake is back' : won ? 'You called it' : 'This ticket is settled'}</h2>
                  <p className="mb-5 mt-1 text-[15px] text-muted">{m.status === 'review' ? 'No result landed in time, so everyone gets back what they staked.' : won ? 'Collect your share of the pot into your balance.' : 'Close it out to tidy your tickets.'}</p>
                  <Button size="lg" full busy={collecting} onClick={collect}>{m.status === 'review' ? 'Get my stake back' : won ? 'Collect my winnings' : 'Close out'}</Button>
                </div>
              ) : paid ? (
                <div className="text-center"><Check className="mx-auto mb-2 size-9 text-yes" aria-hidden /><h2 className="text-[18px] font-semibold">{paid.kind === 'refund' ? 'Refunded' : 'Collected'} <span className="num">${money(paid.amount)}</span></h2><p className="mt-1 text-[15px] text-muted">It is in your balance. <a className="underline" href={explorer('tx', paid.sig)} target="_blank" rel="noreferrer">Receipt</a></p></div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-[16px] font-semibold">{m.status === 'review' ? 'This ticket was refunded' : 'This ticket is settled'}</h2><p className="mt-0.5 text-[14px] text-muted">Staking is closed. Find another one to call.</p></div><LinkButton href="/now" variant="soft">See open tickets</LinkButton></div>
              )
            ) : closed ? (
              <div className="text-center">
                <h2 className="text-[18px] font-semibold">Waiting for the result</h2>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">Staking has closed. The result is due {utc(t.resolvesAt)}, settled by {LANE[t.lane].toLowerCase()}.</p>
              </div>
            ) : (
              <TradePanel m={m} initialSide={side} onDone={async () => { await reload(); setSheet(''); }} />
            )}
          </>
  );

  return (
    <div>
      {/* beUI Pro hero: copper gradient stage, pill kicker, two-tone title, white + outline buttons, avatars line; frosted agent panel on the right holds the bet ticket. */}
      <section className="be-hero on-art relative -mx-1 mb-6 overflow-hidden rounded-[22px] p-4 text-white sm:p-8 lg:p-10">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/now" className="press -ml-1 inline-flex h-10 items-center gap-1.5 rounded-full bg-black/20 px-3 text-[14px] font-medium backdrop-blur hover:bg-black/30"><ArrowLeft className="size-4" glow={false} aria-hidden />Now</Link>
          <button onClick={share} className="press grid size-10 place-items-center rounded-full bg-black/20 backdrop-blur hover:bg-black/30" aria-label="Share this ticket"><Share2 className="size-[18px]" /></button>
        </div>
        <div className={final ? 'grid grid-cols-1 gap-8 [&>*]:min-w-0' : 'grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_400px] [&>*]:min-w-0'}>
          <div>
            <p className="inline-flex h-8 items-center gap-2 rounded-full bg-black/25 pl-1.5 pr-3 text-[12.5px] ring-1 ring-white/15 backdrop-blur"><span className="rounded-full bg-white/15 px-2 py-0.5">{m.category}</span>{closed ? 'Staking closed' : 'Staking closes'} {utc(t.closesAt)}</p>
            <h1 className="break-anywhere mt-5 text-[clamp(30px,4vw,50px)] font-medium leading-[1.05] tracking-[-0.035em]">{(() => { const w = t.title.split(' '); const h = Math.ceil(w.length / 2); return <>{w.slice(0, h).join(' ')} <span className="text-white/60">{w.slice(h).join(' ')}</span></>; })()}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-2"><StatusPill m={m} now={now} /></div>
            <div className="mt-6 flex items-center gap-3 text-[13.5px] text-white/85"><FaceStack faces={m.faces} total={m.traders} size={28} ring="ring-black/30" /><span className="num">{m.traders} {m.traders === 1 ? 'person' : 'people'} · ${money(t.pot)} pot · rule locked on Solana</span></div>
          </div>
          <div className={final ? 'be-frost rounded-[18px] p-5 text-white' : 'be-frost hidden rounded-[18px] p-5 text-white lg:block'}>
            <div className="mb-4 flex items-center gap-1 text-[12.5px]"><span className="rounded-full bg-white px-3 py-1 font-medium text-black">Stake</span><span className="rounded-full px-3 py-1 text-white/75">Rule below</span><span className="ml-auto text-white/70">No Ticket fees</span></div>
            {panel('yes')}
          </div>
        </div>
      </section>
      <div className={final ? 'grid gap-5' : 'grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]'}>
        <div className="min-w-0 space-y-5">
          {m.status !== 'settled' ? (
            <section className="card p-5 sm:p-6" aria-label="Pot on Yes">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow flex items-center gap-2"><span className="live-dot" aria-hidden />Pot on Yes</p>
                  <div className="mt-2 flex items-center gap-3"><p className="display text-[56px] font-semibold leading-none tracking-[-0.04em]"><RollingNumber value={pct(m.price_yes_bps)} />%</p></div>
                </div>
                <dl className="num grid grid-cols-2 gap-x-6 gap-y-1.5 text-right">
                  <dt className="eyebrow self-center">Pot</dt><dd className="text-[15px] font-semibold">${money(t.pot)}</dd>
                  <dt className="eyebrow self-center">People</dt><dd className="flex items-center justify-end gap-2 text-[15px] font-semibold"><FaceStack faces={m.faces} total={m.traders} size={22} ring="ring-[var(--c-card,#141416)]" />{m.traders}</dd>
                </dl>
              </div>
              <div className="flex h-3 overflow-hidden rounded-full bg-well" aria-hidden><span className="h-full bg-yes" style={{ width: `${pct(m.price_yes_bps)}%` }} /><span className="h-full flex-1 bg-no" /></div>
              <div className="mt-2 flex justify-between text-[13px] text-muted num"><span>Yes ${money(t.yesTotal)}</span><span>No ${money(t.noTotal)}</span></div>
              {seeded ? <p className="mt-3 text-[12.5px] text-muted">The pot includes a $1 house seed on each side so the pool can open. It is not counted in people.</p> : null}
            </section>
          ) : null}

          {t.observed || t.evidenceUrl || final ? (
            <section className="card p-5 sm:p-6" aria-labelledby="res-h">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 id="res-h" className="text-[18px] font-semibold">The result</h2><StatusPill m={m} now={now} /></div>
              {t.observed ? <p className="text-[15px]">Value read: <span className="num font-semibold">{t.observed}</span></p> : null}
              {t.evidenceUrl ? <a href={t.evidenceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-accent underline-offset-2 hover:underline">The page we read<ExternalLink className="size-3.5" /></a> : null}
              {t.evidenceHash ? <p className="mt-2 break-all font-mono text-[11.5px] text-muted">sha256 of that page, stored on chain: {t.evidenceHash}</p> : null}
              {m.status === 'review' ? <p className="text-[15px] text-muted">No result landed in time, so everyone gets back what they staked.</p> : null}
            </section>
          ) : null}

          {legs.length ? (
            <section className="card p-5 sm:p-6" aria-labelledby="legs-h">
              <h2 id="legs-h" className="text-[18px] font-semibold">The two legs</h2>
              <ul className="mt-3 space-y-2">{legs.map((l) => (
                <li key={l.id}><Link href={`/now/${l.slug}`} className="press flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-well px-3.5 py-2.5">
                  <span className="min-w-0 text-[15px]"><b className={l.side === 1 ? 'mr-1.5 font-semibold text-yes' : 'mr-1.5 font-semibold text-no'}>{l.side === 1 ? 'Yes' : 'No'}</b>{l.title}</span>
                  <Pill tone={l.outcome === 'yes' ? 'yes' : l.outcome === 'no' ? 'no' : 'neutral'}>{l.outcome ? `Answer: ${l.outcome === 'yes' ? 'Yes' : 'No'}` : l.status === 'voided' ? 'Refunded' : 'Waiting'}</Pill></Link></li>))}
              </ul>
            </section>
          ) : null}

          <RuleCardView r={{ yes_means: t.yesMeans, no_means: t.noMeans, unclear_rule: `everyone is refunded if no result is written by ${utc(new Date(new Date(t.resolvesAt).getTime() + t.voidGraceSecs * 1000).toISOString())}.`, sources: [t.source], deadline: t.resolvesAt, rule_hash: t.ruleHash, text: t.rule }} lockLink={t.sigs.create ? explorer('tx', t.sigs.create) : null} />

          <section className="card p-5 sm:p-6" aria-labelledby="chain-h">
            <h2 id="chain-h" className="text-[18px] font-semibold">On Solana, step by step</h2>
            <p className="mt-1 text-[14px] text-muted">Settled by {LANE[t.lane].toLowerCase()}.</p>
            <ol className="mt-4 space-y-2.5">{steps.map((s, i) => (
              <li key={i} className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2.5 text-[14.5px]"><span className={s.done ? 'size-2.5 shrink-0 rounded-full bg-yes shadow-[0_0_8px_var(--c-yes)]' : 'size-2.5 shrink-0 rounded-full bg-line-2'} /><span className={s.done ? '' : 'text-muted'}>{s.label}</span></span>
                {s.sig ? <a href={explorer('tx', s.sig)} target="_blank" rel="noreferrer noopener" className={s.yours ? 'inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-accent' : 'inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-accent'}>{s.receipt}<ExternalLink className="size-3" glow={false} /></a> : null}
              </li>))}
            </ol>
            <div className="mt-4 flex flex-wrap gap-2">
              {t.rulePda ? <a href={explorer('address', t.rulePda)} target="_blank" rel="noreferrer" className="press inline-flex min-h-9 items-center gap-1.5 rounded-full bg-well px-3 text-[12.5px] font-medium">Rule account<ExternalLink className="size-3.5" /></a> : null}
              {t.betVault ? <a href={explorer('address', t.betVault)} target="_blank" rel="noreferrer" className="press inline-flex min-h-9 items-center gap-1.5 rounded-full bg-well px-3 text-[12.5px] font-medium">pm-AMM vault<ExternalLink className="size-3.5" /></a> : null}
            </div>
            <p className="mt-4 text-[12.5px] leading-relaxed text-muted">Devnet test money only. Not audited. Official results trust one attester key; the rule and the page fingerprint are public so a wrong call is visible. <Link href="/disclaimer" className="underline">Risks</Link></p>
          </section>
        </div>

        <aside className={final ? 'hidden' : 'space-y-4 lg:sticky lg:top-24'}>
          {myYes + myNo > 0n ? (
            <div className="card p-5 text-[15px]">
              <h2 className="eyebrow mb-3">Your stake here</h2>
              {myYes > 0n ? <p className="flex justify-between"><span className="text-yes">On Yes</span><span className="num font-medium">${money(myYes)}</span></p> : null}
              {myNo > 0n ? <p className="flex justify-between"><span className="text-no">On No</span><span className="num font-medium">${money(myNo)}</span></p> : null}
              {myStakes.length ? <div className="mt-3 flex flex-wrap gap-2">{myStakes.map((st) => <a key={st.sig} href={explorer('tx', st.sig)} target="_blank" rel="noreferrer noopener" className="inline-flex h-10 items-center gap-1 rounded-full bg-well px-3.5 text-[13.5px] font-medium text-ink">Your stake{myStakes.length > 1 ? (st.side === 'yes' ? ' on Yes' : ' on No') : ''}<ArrowUpRight className="size-3.5" glow={false} /></a>)}</div> : null}
              {canCollect ? <div className="mt-3"><Button full busy={collecting} onClick={collect}>{vault?.settled ? (won ? 'Collect my winnings' : 'Close out') : 'Get my stake back'}</Button></div> : null}
            </div>
          ) : null}
        </aside>
      </div>
      {/* Phone action bar: floats above the tab bar, only when there is something to do */}
      {!final && !closed ? (
      <div className="glass squircle fixed inset-x-3 bottom-[calc(max(env(safe-area-inset-bottom),10px)+59px+8px)] z-40 p-2 shadow-[var(--shadow-lift)] [--r-lg:22px] lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2">
          <button onClick={() => setSheet('yes')} className="press h-12 rounded-[16px] bg-yes text-[16px] font-semibold text-on-accent">Yes <span className="num opacity-90">{pct(m.price_yes_bps)}%</span></button>
          <button onClick={() => setSheet('no')} className="press h-12 rounded-[16px] bg-no text-[16px] font-semibold text-on-accent">No <span className="num opacity-90">{100 - pct(m.price_yes_bps)}%</span></button>
        </div>
      </div>
      ) : null}
      <Sheet open={!!sheet} onClose={() => setSheet('')} title={t.title}>{sheet ? panel(sheet) : null}</Sheet>
      {!final ? <div className="h-28 lg:hidden" aria-hidden /> : null}
    </div>
  );
}
