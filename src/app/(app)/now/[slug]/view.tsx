'use client';
import { useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { useApi, api, money } from '@/lib/client/api';
import { useNow, ErrorBox, Skeleton } from '@/components/ui';
import { useSession } from '@/lib/client/session';
import { people, explorer, type TicketDetail } from '@/lib/client/types';
import { StakeSheet } from '@/components/ticket/StakeSheet';
import { Back, CatChip, LANE_WORD, RiskNote, Split, Tone, TxLink, clock, closesWords, statusWord, yesPct } from '@/components/ticket/parts';
import { MorphButton, type MorphState } from '@/components/motion';
import { ExternalLink, Lock } from '@/components/icons';
import { waitForSolflare, connect, signAndSend } from '@/lib/client/wallet';

export function TicketView({ slug }: { slug: string }) {
  const { data, error, reload } = useApi<TicketDetail>(`/api/tickets/${slug}`, { refreshMs: 15000 });
  const now = useNow(15000);
  const { me, reload: reloadMe } = useSession();
  const [side, setSide] = useState<'yes' | 'no' | null>(null);
  const [cState, setC] = useState<MorphState>('idle'); const [cErr, setCErr] = useState('');
  if (error) return <div><Back href="/now" label="Now" /><ErrorBox message={error.message} onRetry={reload} /></div>;
  if (!data) return <div className="space-y-4"><Skeleton className="h-8 w-32" /><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;
  const { ticket: t, legs, mine, vault } = data;
  const y = yesPct(t), st = statusWord(t), open = t.status === 'open' && +new Date(t.closesAt) > now;
  const myYes = mine.reduce((a, m) => a + BigInt(m.yes), 0n), myNo = mine.reduce((a, m) => a + BigInt(m.no), 0n);
  const paid = mine.find((m) => m.paid)?.paid ?? null;
  const canCollect = !!mine.length && !paid && (vault?.settled || (vault && !vault.launched && Date.now() / 1000 >= vault.commitEndTs));
  const won = vault?.settled ? (vault.winningSide === 1 ? myYes : myNo) > 0n : false;

  async function collect() {
    if (!me) return; setCErr(''); setC('loading');
    try {
      if (me.signsWith === 'solflare') {
        const w = await waitForSolflare(); if (!w) throw new Error('Open Solflare to collect.');
        const acc = await connect(w); const { tx } = await api<{ tx: string }>(`/api/tickets/${slug}/collect-tx`, { method: 'POST', json: {} });
        await signAndSend(w, acc, tx);
      } else await api(`/api/tickets/${slug}/collect`, { method: 'POST', json: {} });
      setC('done'); await Promise.all([reload(), reloadMe()]);
    } catch (e) { setC('error'); setCErr(e instanceof Error ? e.message : 'Try again.'); }
  }

  const steps: { label: string; sig: string | null; done: boolean }[] = [
    { label: 'Rule locked and ticket listed', sig: t.sigs.create, done: !!t.sigs.create },
    { label: 'House seed, $1 each side', sig: t.sigs.seed, done: !!t.sigs.seed },
    { label: 'Staking closed, pool opened', sig: t.sigs.launch, done: !!t.sigs.launch },
    { label: 'Result written by the rule', sig: t.sigs.resolve, done: !!t.sigs.resolve },
    { label: t.status === 'voided' ? 'Voided, refunds open' : 'Settled, winners can collect', sig: t.sigs.settle ?? t.sigs.void, done: !!(t.sigs.settle || t.sigs.void) },
  ];

  return (
    <div className="mx-auto max-w-[1080px] pb-24 lg:pb-0">
      <Back href="/now" label="Now" />
      <div className="mt-3 grid gap-5 lg:grid-cols-[1.25fr_1fr] lg:gap-7">
        <section className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5"><CatChip category={t.category} /><p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-muted">{t.category} · {open ? closesWords(t.closesAt, now) : st.word}</p></div>
          <h1 className="display mt-3 text-[30px] font-semibold leading-[1.08] tracking-[-0.035em] [overflow-wrap:anywhere] sm:text-[40px]">{t.title}</h1>
          <div className="stub stub-mid mt-5 rounded-[26px] bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div><p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Of the pot on Yes</p><p className="num mt-1 text-[52px] font-semibold leading-none text-yes">{y}%</p></div>
              <dl className="grid grid-cols-2 gap-x-5 gap-y-1 text-right text-[13.5px]"><dt className="text-muted">Pot</dt><dd className="num font-semibold">${money(t.pot)}</dd><dt className="text-muted">People</dt><dd className="num font-semibold">{people(t)}</dd></dl>
            </div>
            <Split bps={t.yesBps} className="mt-4" />
            <div className="perf my-5" aria-hidden />
            <div className="grid gap-3 text-[14.5px] sm:grid-cols-2">
              <p><span className="font-semibold text-yes">Yes</span> <span className="text-ink-2">{t.yesMeans}</span></p>
              <p><span className="font-semibold text-no">No</span> <span className="text-ink-2">{t.noMeans}</span></p>
            </div>
            {t.houseSeed && t.houseSeed !== '0' ? <p className="mt-4 text-[12.5px] text-muted">The pot includes a $1 house seed on each side, so the pool can open. It is not counted in people or in our numbers.</p> : null}
          </div>

          {t.status === 'settled' || t.status === 'resolved' || t.observed ? (
            <div className="mt-5 rounded-[22px] bg-card p-5 hairline">
              <div className="flex items-center justify-between gap-3"><h2 className="text-[17px] font-semibold">Result</h2><Tone tone={st.tone}>{st.word}</Tone></div>
              {t.observed ? <p className="mt-2 text-[15px] text-ink-2">Observed: <span className="num font-semibold text-ink">{t.observed}</span></p> : null}
              {t.evidenceUrl ? <a href={t.evidenceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[14px] text-accent-ink underline">Source page we read<ExternalLink className="size-3.5" /></a> : null}
              {t.evidenceHash ? <p className="mt-2 break-all font-mono text-[11.5px] text-muted">sha256 of that page, stored on chain: {t.evidenceHash}</p> : null}
            </div>
          ) : null}

          {legs.length ? (
            <div className="mt-5 rounded-[22px] bg-card p-5 hairline">
              <h2 className="text-[17px] font-semibold">The two legs</h2>
              <ul className="mt-3 space-y-2">{legs.map((l) => (
                <li key={l.id}><Link href={`/now/${l.slug}`} className="press flex items-center justify-between gap-3 rounded-[16px] bg-well p-3.5">
                  <span className="min-w-0"><span className={clsx('mr-2 font-semibold', l.side === 1 ? 'text-yes' : 'text-no')}>{l.side === 1 ? 'Yes' : 'No'}</span><span className="text-[14.5px]">{l.title}</span></span>
                  <Tone tone={statusWord({ status: l.status as never, outcome: l.outcome }).tone}>{statusWord({ status: l.status as never, outcome: l.outcome }).word}</Tone></Link></li>))}
              </ul>
            </div>
          ) : null}

          {mine.length ? (
            <div className="mt-5 rounded-[22px] bg-card p-5 hairline">
              <h2 className="text-[17px] font-semibold">Your ticket</h2>
              <p className="mt-2 text-[15px] text-ink-2">{myYes > 0n ? <>Yes <span className="num font-semibold text-ink">${money(myYes)}</span> </> : null}{myNo > 0n ? <>No <span className="num font-semibold text-ink">${money(myNo)}</span></> : null}</p>
              {paid ? <p className="mt-2 text-[14px] text-muted">{paid.kind === 'refund' ? 'Refunded' : 'Collected'} <span className="num text-ink">${money(paid.amount)}</span>. <a className="underline" href={explorer('tx', paid.sig)} target="_blank" rel="noreferrer">Receipt</a></p> : null}
              {canCollect ? (<div className="mt-3"><MorphButton state={cState} onClick={collect} tone={won || !vault?.settled ? 'yes' : 'ink'} className="h-12 w-full rounded-full"
                labels={{ idle: vault?.settled ? (won ? 'Collect your winnings' : 'Close out this ticket') : 'Get your stake back', loading: 'Collecting', done: 'Collected', error: 'Try again' }} />{cErr ? <p className="mt-2 text-[13px] text-no">{cErr}</p> : null}</div>) : null}
            </div>
          ) : null}
        </section>

        <aside className="min-w-0 space-y-5">
          <div className="rounded-[22px] bg-card p-5 hairline">
            <div className="flex items-center gap-2"><Lock className="size-4 text-yes" /><h2 className="text-[17px] font-semibold">The rule, locked</h2></div>
            <p className="mt-3 text-[14.5px] leading-[1.55] text-ink-2 [overflow-wrap:anywhere]">{t.rule}</p>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[13.5px]">
              <dt className="text-muted">Settles by</dt><dd>{LANE_WORD[t.lane]}</dd>
              <dt className="text-muted">Source</dt><dd className="min-w-0">{t.source.url.startsWith('http') ? <a href={t.source.url} target="_blank" rel="noreferrer" className="underline [overflow-wrap:anywhere]">{t.source.name}</a> : t.source.name}</dd>
              <dt className="text-muted">Staking closes</dt><dd className="num">{clock(t.closesAt)}</dd>
              <dt className="text-muted">Result at</dt><dd className="num">{clock(t.resolvesAt)}</dd>
              <dt className="text-muted">Rule hash</dt><dd className="truncate font-mono text-[12px]" title={t.ruleHash}>{t.ruleHash}</dd>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {t.rulePda ? <a href={explorer('address', t.rulePda)} target="_blank" rel="noreferrer" className="press inline-flex min-h-9 items-center gap-1.5 rounded-full bg-well px-3 text-[12.5px] font-medium">Rule account<ExternalLink className="size-3.5" /></a> : null}
              {t.betVault ? <a href={explorer('address', t.betVault)} target="_blank" rel="noreferrer" className="press inline-flex min-h-9 items-center gap-1.5 rounded-full bg-well px-3 text-[12.5px] font-medium">pm-AMM vault<ExternalLink className="size-3.5" /></a> : null}
            </div>
          </div>
          <div className="rounded-[22px] bg-card p-5 hairline">
            <h2 className="text-[17px] font-semibold">On chain, step by step</h2>
            <ol className="mt-3 space-y-2.5">{steps.map((s, i) => (
              <li key={i} className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2.5 text-[14px]"><span className={clsx('size-2.5 shrink-0 rounded-full', s.done ? 'bg-yes shadow-[0_0_8px_var(--c-yes)]' : 'bg-line-2')} /><span className={s.done ? 'text-ink' : 'text-muted'}>{s.label}</span></span>
                {s.sig ? <TxLink sig={s.sig} label="tx" /> : null}
              </li>))}
            </ol>
          </div>
          <RiskNote />
        </aside>
      </div>

      {open ? (
        <div className="fixed inset-x-3 bottom-[calc(max(env(safe-area-inset-bottom),10px)+66px)] z-40 grid grid-cols-2 gap-2 rounded-[22px] bg-raised p-2 shadow-[var(--shadow-lift)] backdrop-blur-xl lg:static lg:mt-6 lg:max-w-[560px] lg:bg-transparent lg:p-0 lg:shadow-none">
          <button onClick={() => setSide('yes')} className="press h-14 rounded-[16px] bg-yes text-[17px] font-semibold text-black">Yes <span className="num opacity-75">{y}%</span></button>
          <button onClick={() => setSide('no')} className="press h-14 rounded-[16px] bg-no text-[17px] font-semibold text-black">No <span className="num opacity-75">{100 - y}%</span></button>
        </div>
      ) : null}
      <StakeSheet t={t} side={side} onClose={() => setSide(null)} onDone={reload} />
    </div>
  );
}
