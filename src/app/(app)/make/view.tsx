'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import { Wand2, Lock, Lightbulb, Plus, Trash2, ArrowLeft, Check, Loader2, MessageSquareText, ScrollText, Gavel, Undo2 } from 'lucide-react';
import { PageTitle } from '@/components/AppShell';
import { NeedSignIn } from '@/components/NeedSignIn';
import { VoiceButton } from '@/components/VoiceButton';
import { Button } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { api } from '@/lib/client/api';
import type { RuleCard } from '@/lib/client/types';

const WHEN = [
  { id: '10m', label: '10 minutes', ms: 10.5 * 60e3 }, { id: '1h', label: '1 hour', ms: 3600e3 },
  { id: '1d', label: '1 day', ms: 86400e3 }, { id: '1w', label: '1 week', ms: 7 * 86400e3 }, { id: 'pick', label: 'Pick a date', ms: 0 },
];
const IDEAS = ['Will it rain in Accra tomorrow?', 'Will Bitcoin close above 100,000 dollars on Friday?', 'Will Arsenal beat Chelsea this weekend?'];
const CATS = ['Money', 'Tech', 'Sport', 'World', 'Weather', 'Culture'];
const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="block"><span className="mb-1.5 block text-[14px] font-semibold text-ink-2">{label}</span>{children}{hint ? <span className="mt-1 block text-[13px] text-muted">{hint}</span> : null}</label>;
}
const inputCls = 'w-full rounded-2xl border border-line bg-raised px-4 py-3 text-[16px] leading-relaxed outline-none focus:border-accent/50';

const LOCK_STEPS = ['Saving your rules', 'Writing their fingerprint to Solana', 'Opening the market with 200 practice dollars'];

export function MakeView() {
  const router = useRouter(); const toast = useToast();
  const [text, setText] = useState('');
  const [when, setWhen] = useState('1d');
  const [picked, setPicked] = useState(() => toLocalInput(new Date(Date.now() + 3 * 86400e3)));
  const [card, setCard] = useState<RuleCard | null>(null);
  const [busy, setBusy] = useState<'' | 'draft' | 'lock'>('');
  const deadline = () => { const w = WHEN.find((x) => x.id === when)!; return w.ms ? new Date(Date.now() + w.ms) : new Date(picked); };

  async function draft() {
    setBusy('draft');
    try { const r = await api<{ card: RuleCard }>('/api/rules/draft', { method: 'POST', json: { question: text, deadline: deadline().toISOString() } }); setCard(r.card); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    catch (e) { toast((e as Error).message, 'bad'); } finally { setBusy(''); }
  }
  async function lock() {
    if (!card) return;
    setBusy('lock');
    try {
      const r = await api<{ slug: string }>('/api/markets', { method: 'POST', json: { ...card, deadline: deadline().toISOString() } });
      toast('Locked. Your question is live.');
      router.push(`/markets/${r.slug}`);
    } catch (e) { toast((e as Error).message, 'bad'); setBusy(''); }
  }
  const upd = (patch: Partial<RuleCard>) => setCard((c) => (c ? { ...c, ...patch } : c));

  return (
    <NeedSignIn next="/make" why="Sign in to ask a question. It takes a few seconds with Google or your email.">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
        <AnimatePresence mode="wait" initial={false}>
          {!card ? (
            <motion.div key="ask" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.28 }}>
              <PageTitle title="Ask a question" sub="Type it the way you would say it. The referee turns it into rules nobody can argue with." />
              <div className="card p-5 sm:p-6">
                <label htmlFor="q" className="mb-2 block text-[15px] font-semibold">Your question</label>
                <div className="flex items-start gap-3">
                  <textarea id="q" rows={3} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} placeholder="Will it rain in Accra tomorrow?"
                    className={clsx(inputCls, 'min-h-[104px] resize-none text-[18px]')} />
                  <VoiceButton onText={(t) => setText(t)} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {IDEAS.map((i) => <button key={i} onClick={() => setText(i)} className="press min-h-10 rounded-full bg-sky-50 px-3.5 py-2 text-left text-[14px] text-ink-2">{i}</button>)}
                </div>
                <h2 className="mb-2 mt-6 text-[15px] font-semibold">When do we find out?</h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {WHEN.map((w) => (
                    <button key={w.id} onClick={() => setWhen(w.id)} aria-pressed={when === w.id}
                      className={clsx('press h-12 rounded-2xl border text-[15px] font-medium', when === w.id ? 'border-accent/40 bg-accent-soft text-accent-ink' : 'border-line bg-raised text-ink-2 hover:bg-sky-50', w.id === 'pick' && 'col-span-2 sm:col-span-1')}>{w.label}</button>
                  ))}
                </div>
                {when === 'pick' ? <input type="datetime-local" value={picked} min={toLocalInput(new Date(Date.now() + 11 * 60e3))} onChange={(e) => setPicked(e.target.value)} className={clsx(inputCls, 'mt-3 h-12')} aria-label="Deadline date and time" /> : null}
                <Button size="lg" full className="mt-6" busy={busy === 'draft'} disabled={text.trim().length < 8} onClick={draft}><Wand2 className="size-5" aria-hidden />{busy === 'draft' ? 'Writing fair rules' : 'Write fair rules'}</Button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="card" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.28 }}>
              <button onClick={() => setCard(null)} disabled={busy === 'lock'} className="press -ml-2 mb-3 inline-flex h-11 items-center gap-1.5 rounded-full px-2 text-[15px] font-medium text-muted hover:text-ink"><ArrowLeft className="size-5" aria-hidden />Change question</button>
              <PageTitle title="Check the rules" sub="Fix anything that is not right. Once you lock them, nobody can change them." />
              {card.flags.length ? (
                <div className="card mb-4 border-warn/20 bg-warn-soft/60 p-5">
                  <h2 className="mb-2 flex items-center gap-2 text-[16px] font-semibold text-warn"><Lightbulb className="size-5" aria-hidden />We tightened some words</h2>
                  <ul className="space-y-2 text-[15px] leading-relaxed">
                    {card.flags.map((f, i) => <li key={i}><b className="font-semibold">&ldquo;{f.words}&rdquo;</b> {f.why} <span className="text-ink-2">Better: {f.better}</span></li>)}
                  </ul>
                </div>
              ) : null}
              <div className="card space-y-5 p-5 sm:p-6">
                <Field label="Question"><textarea rows={2} className={clsx(inputCls, 'resize-none text-[17px] font-semibold')} value={card.question} onChange={(e) => upd({ question: e.target.value })} /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Yes means"><textarea rows={3} className={clsx(inputCls, 'resize-none border-yes/25 bg-yes-soft/40')} value={card.yes_means} onChange={(e) => upd({ yes_means: e.target.value })} /></Field>
                  <Field label="No means"><textarea rows={3} className={clsx(inputCls, 'resize-none border-no/25 bg-no-soft/40')} value={card.no_means} onChange={(e) => upd({ no_means: e.target.value })} /></Field>
                </div>
                <div>
                  <span className="mb-1.5 block text-[14px] font-semibold text-ink-2">Where the referee looks</span>
                  <div className="space-y-2">
                    {card.sources.map((s, i) => (
                      <div key={i} className="flex gap-2">
                        <input aria-label={`Source ${i + 1} address`} className={clsx(inputCls, 'h-12 py-0 text-[15px]')} value={s.url} onChange={(e) => upd({ sources: card.sources.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} />
                        <button onClick={() => upd({ sources: card.sources.filter((_, j) => j !== i) })} className="press grid size-12 shrink-0 place-items-center rounded-2xl border border-line bg-raised text-muted hover:text-no" aria-label={`Remove source ${i + 1}`}><Trash2 className="size-5" /></button>
                      </div>
                    ))}
                    {card.sources.length < 3 ? <button onClick={() => upd({ sources: [...card.sources, { name: '', url: 'https://' }] })} className="press inline-flex h-11 items-center gap-2 rounded-full px-3 text-[15px] font-semibold text-accent hover:bg-accent-soft"><Plus className="size-4" aria-hidden />Add a source</button> : null}
                  </div>
                </div>
                <Field label="If it is unclear"><textarea rows={2} className={clsx(inputCls, 'resize-none')} value={card.unclear_rule} onChange={(e) => upd({ unclear_rule: e.target.value })} /></Field>
                <Field label="Topic">
                  <div className="flex flex-wrap gap-2">{CATS.map((c) => <button key={c} onClick={() => upd({ category: c })} aria-pressed={card.category === c} className={clsx('press h-10 rounded-full border px-4 text-[15px] font-medium', card.category === c ? 'border-accent/40 bg-accent-soft text-accent-ink' : 'border-line bg-raised text-ink-2')}>{c}</button>)}</div>
                </Field>
              </div>
              <div className="sticky bottom-24 mt-5 lg:bottom-6">
                {busy === 'lock' ? (
                  <div className="card p-5" role="status" aria-live="polite">
                    <ol className="space-y-2.5">{LOCK_STEPS.map((s) => <li key={s} className="flex items-center gap-3 text-[15px]"><Loader2 className="size-5 animate-spin text-accent" aria-hidden />{s}</li>)}</ol>
                  </div>
                ) : (
                  <Button size="lg" full onClick={lock} variant="dark" className="shadow-[var(--shadow-lift)]"><Lock className="size-5" aria-hidden />Lock the rules and open betting</Button>
                )}
                <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[13px] text-muted"><Check className="size-4 text-yes" aria-hidden />Free. We pay the network fees.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
        <HowItWorks locked={!!card} />
      </div>
    </NeedSignIn>
  );
}

const STEPS = [
  { icon: MessageSquareText, t: 'You ask', d: 'Type or say any yes or no question with a deadline.' },
  { icon: ScrollText, t: 'Rules get written', d: 'What counts as Yes, what counts as No, and which pages decide it.' },
  { icon: Lock, t: 'Rules are locked on Solana', d: 'Their fingerprint goes on chain before anyone can bet.' },
  { icon: Gavel, t: 'Three referees decide', d: 'Each must quote the page word for word. Two must agree.' },
  { icon: Undo2, t: 'Unclear means refund', d: 'If they cannot agree, nobody wins and everyone gets their money back.' },
];

function HowItWorks({ locked }: { locked: boolean }) {
  return (
    <aside className="hidden lg:block">
      <div className="card card-glow sticky top-28 p-6">
        <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">What happens next</p>
        <ol className="relative mt-5 space-y-5">
          <span className="absolute bottom-3 left-[19px] top-3 w-px bg-line" aria-hidden />
          {STEPS.map((s, i) => {
            const on = locked ? i <= 1 : i === 0;
            return (
              <motion.li key={s.t} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * i }} className="relative flex gap-3.5">
                <span className={clsx('relative z-10 grid size-10 shrink-0 place-items-center rounded-xl hairline', on ? 'bg-accent text-on-accent' : 'bg-raised text-muted')}><s.icon className="size-[18px]" aria-hidden /></span>
                <div className="min-w-0 pt-0.5">
                  <p className={clsx('text-[15px] font-semibold', on ? 'text-ink' : 'text-ink-2')}>{s.t}</p>
                  <p className="mt-0.5 text-[13.5px] leading-relaxed text-muted">{s.d}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>
        <p className="mt-6 rounded-2xl bg-well p-3.5 text-[13px] leading-relaxed text-muted hairline">Practice money on Solana devnet. Free to ask: we pay every network fee.</p>
      </div>
    </aside>
  );
}
