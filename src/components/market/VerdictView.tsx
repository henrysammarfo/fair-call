'use client';
import { useRef, useState } from 'react';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { CheckCircle2, XCircle, Scale, Quote, Volume2, ExternalLink, ShieldAlert, Check, X } from 'lucide-react';
import { Pill } from '@/components/ui';
import type { Verdict } from '@/lib/client/types';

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

  return (
    <section className="card overflow-hidden" aria-labelledby="verdict-h">
      <div className={clsx('relative px-5 py-6 sm:px-6', v.outcome ? (yes ? 'bg-gradient-to-br from-yes-soft to-transparent' : 'bg-gradient-to-br from-no-soft to-transparent') : 'bg-gradient-to-br from-warn-soft to-transparent')}>
        <div className="flex items-start gap-4">
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.4, duration: 0.6 }}
            className={clsx('grid size-14 shrink-0 place-items-center rounded-2xl', v.outcome ? (yes ? 'bg-yes text-on-accent' : 'bg-no text-on-accent') : 'bg-warn text-on-accent')}>
            {v.outcome ? (yes ? <CheckCircle2 className="size-8" /> : <XCircle className="size-8" />) : <Scale className="size-7" />}
          </motion.div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">Referee verdict</p>
            <h2 id="verdict-h" className="text-[24px] font-semibold tracking-[-0.02em]">{headline}</h2>
            {v.summary ? <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{v.summary}</p> : null}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={listen} disabled={speaking} className="press inline-flex h-11 items-center gap-2 rounded-full bg-raised px-4 text-[14px] font-semibold shadow-[var(--shadow-soft)] disabled:opacity-60">
            <Volume2 className="size-4" aria-hidden />{speaking ? 'Reading it out' : 'Listen'}
          </button>
          {links.memo ? <a href={links.memo} target="_blank" rel="noreferrer noopener" className="press inline-flex h-11 items-center gap-2 rounded-full bg-raised px-4 text-[14px] font-semibold shadow-[var(--shadow-soft)]">Receipt on Solana<ExternalLink className="size-4" aria-hidden /></a> : null}
          {links.resolve ? <a href={links.resolve} target="_blank" rel="noreferrer noopener" className="press inline-flex h-11 items-center gap-2 rounded-full bg-raised px-4 text-[14px] font-semibold shadow-[var(--shadow-soft)]">Verdict saved in our program<ExternalLink className="size-4" aria-hidden /></a> : null}
        </div>
      </div>

      <div className="space-y-3 p-5 sm:p-6">
        <h3 className="text-[16px] font-semibold">How each referee voted</h3>
        {(v.votes ?? []).map((vote, i) => (
          <motion.div key={vote.referee} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i, duration: 0.3 }}
            className="rounded-2xl border border-line p-4">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-semibold">{vote.referee}</span>
              <Pill tone={vote.answer === 'yes' ? 'yes' : vote.answer === 'no' ? 'no' : 'warn'}>{vote.answer === 'yes' ? 'Yes' : vote.answer === 'no' ? 'No' : 'Unsure'}</Pill>
              <span className="ml-auto text-[13px] font-medium text-muted">{vote.counted ? 'Counted' : 'Not counted'}</span>
            </div>
            <p className="text-[15px] leading-relaxed text-ink-2">{vote.reason}</p>
            {vote.quotes.map((q, j) => (
              <figure key={j} className="mt-3 rounded-xl bg-sky-50 p-3">
                <div className="flex gap-2.5">
                  <Quote className="mt-0.5 size-4 shrink-0 text-faint" aria-hidden />
                  <blockquote className="min-w-0 flex-1 break-anywhere text-[14px] italic leading-relaxed text-ink-2">{q.text.replace(/[#*_`>]+/g, ' ').replace(/\s+/g, ' ').trim()}</blockquote>
                </div>
                <figcaption className={clsx('ml-6.5 mt-2 inline-flex h-6 items-center gap-1 rounded-full px-2 text-[12px] font-semibold', q.found ? 'bg-yes-soft text-yes' : 'bg-no-soft text-no')}>
                  {q.found ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}{q.found ? `Found on page ${q.n}` : 'Not on the page'}
                </figcaption>
              </figure>
            ))}
          </motion.div>
        ))}
        {v.evidence?.length ? (
          <>
            <h3 className="pt-2 text-[16px] font-semibold">Pages the referee read</h3>
            <ol className="space-y-2">
              {v.evidence.map((e) => (
                <li key={e.n} className="flex items-start gap-3 rounded-2xl bg-sky-50 p-3.5">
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
