'use client';
import { useRef, useState } from 'react';
import clsx from 'clsx';
import { Volume2, ExternalLink, ShieldAlert, Check, X } from '@/components/icons';
import { Pill } from '@/components/ui';
import type { Verdict } from '@/lib/client/types';
import { RefereeCircuit } from '@/components/circuit/RefereeCircuit';
import { circuitFromVerdict } from '@/components/circuit/fromVerdict';
import { TraceWaterfall, traceRows, ExpandCard } from '@/components/TraceWaterfall';

export function VerdictView({ v, links }: { v: Verdict; links: { memo: string | null; resolve: string | null } }) {
  const [speaking, setSpeaking] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const yes = v.outcome === 'yes';
  const headline = v.outcome ? `The answer is ${yes ? 'Yes' : 'No'}` : 'No clear answer, so everyone got their money back';

  async function listen() {
    // The spoken verdict carries the proof, not just the result: which page, and the exact words it rests on.
    const counted = (v.votes ?? []).find((x) => x.counted && x.quotes?.some((qq) => qq.found));
    const qt = counted?.quotes.find((qq) => qq.found);
    const src = qt ? (v.evidence ?? []).find((e) => e.n === qt.n) : null;
    const proof = qt ? ` ${counted!.referee} quoted ${src?.title ? src.title.split(/[|:]/)[0].trim() : 'the source page'}: ${qt.text.replace(/[#*_`>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160)}.` : '';
    const tail = v.outcome ? ' If you called it, your winnings are ready to collect.' : ' Every stake has been returned.';
    const text = `${headline}. ${v.summary ?? ''}${proof}${tail}`;
    setSpeaking(true);
    try {
      const r = await fetch('/api/voice/tts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) });
      if (!r.ok) throw new Error('off');
      const url = URL.createObjectURL(await r.blob());
      audio.current?.pause(); audio.current = new Audio(url);
      audio.current.onended = () => setSpeaking(false);
      await audio.current.play();
    } catch {
      if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(text); u.onend = () => setSpeaking(false); speechSynthesis.speak(u); } else setSpeaking(false);
    }
  }

  const circuit = circuitFromVerdict(v, links);
  const steps = traceRows(v.trace);
  const tone = v.outcome ? (yes ? 'var(--c-yes)' : 'var(--c-no)') : 'var(--c-warn)';
  const votes = v.votes ?? [];
  const voteList = (
    <ul className="space-y-3">
      {votes.map((vote) => (
        <li key={vote.referee} className="rounded-[16px] bg-well p-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-[15px] font-semibold">{vote.referee}</span>
            <Pill tone={vote.answer === 'yes' ? 'yes' : vote.answer === 'no' ? 'no' : 'warn'}>{vote.answer === 'yes' ? 'Yes' : vote.answer === 'no' ? 'No' : 'Unsure'}</Pill>
            <span className="ml-auto font-mono text-[11px] uppercase tracking-[.08em] text-muted">{vote.counted ? 'Counted' : 'Not counted'}</span>
          </div>
          <p className="text-[15px] leading-relaxed text-ink-2">{vote.reason}</p>
          {vote.quotes.map((q, j) => (
            <figure key={j} className="mt-3 rounded-[12px] bg-raised p-3">
              <blockquote className="break-anywhere border-l-2 pl-3 text-[15px] leading-relaxed text-ink-2" style={{ borderColor: q.found ? 'var(--c-yes)' : 'var(--c-no)' }}>{q.text.replace(/[#*_`>|]+/g, ' ').replace(/\s+/g, ' ').trim()}</blockquote>
              <figcaption className={clsx('mt-2 inline-flex items-center gap-1 pl-3 font-mono text-[11px] uppercase tracking-[.06em]', q.found ? 'text-yes' : 'text-no')}>
                {q.found ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}
                {q.found ? `Found on page ${q.n}` : 'Not on the page'}
                {q.found && v.evidence?.find((e) => e.n === q.n)?.hash ? <span className="text-faint"> · sha {v.evidence.find((e) => e.n === q.n)!.hash.slice(0, 4)}…</span> : null}
              </figcaption>
            </figure>
          ))}
        </li>
      ))}
    </ul>
  );

  return (
    <section className="card overflow-hidden" aria-labelledby="verdict-h">
      <div className="px-5 pt-6 sm:px-6">
        <p className="eyebrow">Referee verdict</p>
        <h2 id="verdict-h" className="display mt-2 text-[26px] font-semibold tracking-[-0.03em] sm:text-[30px]" style={{ color: tone }}>{headline}</h2>
        {v.summary ? <p className="mt-1.5 max-w-[65ch] text-[15px] leading-relaxed text-ink-2">{v.summary}</p> : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={listen} disabled={speaking} className={clsx('press inline-flex h-11 items-center gap-2 rounded-full bg-raised px-4 text-[14px] font-semibold shadow-[var(--shadow-soft)]', speaking && 'prism')}>
            <Volume2 className="relative size-4" aria-hidden /><span className="relative">{speaking ? 'Reading it out' : 'Listen'}</span>
          </button>
          {links.resolve ? <a href={links.resolve} target="_blank" rel="noreferrer noopener" className="press inline-flex h-11 items-center gap-2 rounded-full bg-raised px-4 text-[14px] font-semibold shadow-[var(--shadow-soft)]">Verdict saved in our program<ExternalLink className="size-4" aria-hidden /></a> : null}
          {links.memo ? <a href={links.memo} target="_blank" rel="noreferrer noopener" className="press inline-flex h-11 items-center gap-2 rounded-full px-4 text-[14px] font-medium text-muted hover:text-ink">Readable receipt<ExternalLink className="size-4" aria-hidden /></a> : null}
        </div>
      </div>

      {circuit ? <div className="px-5 pt-6 sm:px-6"><RefereeCircuit data={circuit} mode="once" /></div> : null}

      {steps.length ? (
        <div className="mx-5 mt-5 rounded-[16px] bg-well p-4 sm:mx-6">
          <div className="mb-3 flex items-baseline justify-between gap-3"><p className="eyebrow">What ran, and how long it took</p><p className="font-mono text-[11px] text-faint">real timings</p></div>
          <TraceWaterfall steps={steps} />
        </div>
      ) : null}

      <div className="space-y-3 p-5 sm:p-6">
        <div className="hidden sm:block">
          <h3 className="mb-3 text-[16px] font-semibold">How each referee voted</h3>
          {voteList}
        </div>
        <div className="sm:hidden">
          <ExpandCard className="bg-well shadow-none" title="How each referee voted" chips={votes.map((x) => (
            <span key={x.referee} className={clsx('squircle grid size-7 place-items-center text-[11px] font-semibold [--r-lg:8px]', x.counted ? (x.answer === 'yes' ? 'bg-yes-soft text-yes' : 'bg-no-soft text-no') : 'bg-raised text-muted')}>{x.referee.replace(/^Referee\s*/, '')}</span>
          ))}>{voteList}</ExpandCard>
        </div>
        {v.evidence?.length ? (
          <>
            <h3 className="pt-2 text-[16px] font-semibold">Pages the referee read</h3>
            <ol className="space-y-2">
              {v.evidence.map((e) => (
                <li key={e.n} className="flex items-start gap-3 rounded-[16px] bg-well p-3.5">
                  <span className="num grid size-7 shrink-0 place-items-center rounded-full bg-raised text-[13px] font-semibold">{e.n}</span>
                  <div className="min-w-0 flex-1">
                    <a href={e.url} target="_blank" rel="noreferrer noopener" className="block truncate text-[15px] font-medium hover:text-accent">{e.title || e.url}</a>
                    <p className="break-anywhere text-[12px] text-muted">Page fingerprint <span className="font-mono">{e.hash.slice(0, 12)}</span></p>
                    {e.flagged ? <p className="mt-1 inline-flex items-center gap-1 text-[13px] font-medium text-warn"><ShieldAlert className="size-4" aria-hidden />Ignored: the page tried to give the referee orders</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </>
        ) : null}
      </div>
    </section>
  );
}
