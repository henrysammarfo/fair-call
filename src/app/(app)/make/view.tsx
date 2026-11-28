'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, ArrowRight, Wand2, Lock, Lightbulb, Plus, Trash2, ArrowLeft, Check, MessageSquareText, ScrollText, Gavel, Undo2 } from '@/components/icons';
import { MorphButton, Segmented } from '@/components/motion';
import { useEffect } from 'react';
import { PageTitle } from '@/components/AppShell';
import { NeedSignIn } from '@/components/NeedSignIn';
import { VoiceButton } from '@/components/VoiceButton';
import { Button } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { api } from '@/lib/client/api';
import type { RuleCard } from '@/lib/client/types';

const WHEN = [
  { id: '10m', label: '5 minutes', ms: 6.5 * 60e3 }, { id: '1h', label: '1 hour', ms: 3600e3 },
  { id: '1d', label: '1 day', ms: 86400e3 }, { id: '1w', label: '1 week', ms: 7 * 86400e3 }, { id: 'pick', label: 'Pick a date', ms: 0 },
];
const IDEAS = ['Will it rain in Accra tomorrow?', 'Will Bitcoin close above 100,000 dollars on Friday?', 'Will Arsenal beat Chelsea this weekend?'];
const CATS = ['Money', 'Tech', 'Sport', 'World', 'Weather', 'Culture'];
const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

function Field({ label, children, hint, i = 0 }: { label: string; children: React.ReactNode; hint?: string; i?: number }) {
  return (
    <motion.label initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.06 * i, ease: [0.23, 1, 0.32, 1] }} className="block">
      <span className="eyebrow mb-2 block">{label}</span>{children}{hint ? <span className="mt-1 block text-[13px] text-muted">{hint}</span> : null}
    </motion.label>
  );
}
const inputCls = 'w-full rounded-[14px] bg-well px-4 py-3 text-[16px] leading-relaxed outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--c-accent)]';

const LOCK_STEPS = ['Saving your rules…', 'Writing their fingerprint to Solana…', 'Opening the market with 200 practice dollars…'];

export function MakeView() {
  const router = useRouter(); const toast = useToast();
  const [text, setText] = useState('');
  const [when, setWhen] = useState('1d');
  const [picked, setPicked] = useState(() => toLocalInput(new Date(Date.now() + 3 * 86400e3)));
  const [card, setCard] = useState<RuleCard | null>(null);
  const [busy, setBusy] = useState<'' | 'draft' | 'lock'>('');
  const [step, setStep] = useState(0);
  const [locked, setLocked] = useState<string | null>(null);
  const deadline = () => { const w = WHEN.find((x) => x.id === when)!; return w.ms ? new Date(Date.now() + w.ms) : new Date(picked); };

  async function draft() {
    setBusy('draft');
    try { const r = await api<{ card: RuleCard }>('/api/rules/draft', { method: 'POST', json: { question: text, deadline: deadline().toISOString() } }); setCard(r.card); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    catch (e) { toast((e as Error).message, 'bad'); } finally { setBusy(''); }
  }
  async function lock() {
    if (!card) return;
    setBusy('lock'); setStep(0);
    const t = setInterval(() => setStep((x) => Math.min(x + 1, LOCK_STEPS.length - 1)), 2200);
    try {
      const r = await api<{ slug: string; rule_hash?: string }>('/api/markets', { method: 'POST', json: { ...card, deadline: deadline().toISOString() } });
      clearInterval(t);
      setLocked(r.rule_hash ?? '');
      toast('Locked. Your question is live.');
      setTimeout(() => router.push(`/markets/${r.slug}`), 2200);
    } catch (e) { clearInterval(t); toast((e as Error).message, 'bad'); setBusy(''); }
  }
  const upd = (patch: Partial<RuleCard>) => setCard((c) => (c ? { ...c, ...patch } : c));

  return (
    <NeedSignIn next="/make" why="Sign in to ask a question. It takes a few seconds with Google or your email.">
      <div className={clsx('mx-auto grid gap-8', card ? 'max-w-6xl lg:grid-cols-[minmax(0,1fr)_360px]' : 'max-w-[1240px]')}>
        <div className="min-w-0">
        <AnimatePresence mode="wait" initial={false}>
          {!card ? (
            <motion.div key="ask" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.28 }}>
              {/* Filmagic: violet aurora stage, "New" pill, huge two-line grey headline, a prompt box that overlaps the stage edge, "Try" chips. */}
              <section className="film-aura relative -mx-1 overflow-hidden rounded-[28px] px-4 pb-28 pt-12 text-center sm:px-10 sm:pb-36 sm:pt-16">
                <p className="inline-flex h-8 items-center gap-2 rounded-full bg-white/[.07] pl-1 pr-3 text-[12.5px] text-white/80 ring-1 ring-white/10"><span className="rounded-full bg-[#7c5cff] px-2 py-0.5 text-[11.5px] font-medium text-white">New</span>Say it out loud · rules in seconds<ChevronRightIcon /></p>
                <h1 className="mx-auto mt-6 max-w-[900px] bg-gradient-to-b from-white to-white/55 bg-clip-text text-[clamp(40px,7vw,92px)] font-semibold leading-[.98] tracking-[-0.045em] text-transparent">Ask a question.<br />Get fair rules.</h1>
                <p className="mx-auto mt-5 max-w-[520px] text-[16px] text-white/65">Type it the way you would say it. The referee writes rules nobody can argue with, in the style of a real market.</p>
              </section>
              <div className="relative z-10 mx-auto -mt-20 max-w-[760px] rounded-[22px] bg-[#121218] p-3 shadow-[0_30px_80px_-20px_#000,0_0_0_1px_rgb(255_255_255/.08)] focus-within:shadow-[0_30px_80px_-20px_#000,0_0_0_1px_#7c5cff] sm:-mt-24">
                <label htmlFor="q" className="sr-only">Your question</label>
                <textarea id="q" rows={3} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} placeholder="Will it rain in Accra tomorrow?"
                  onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && text.trim().length >= 8) draft(); }}
                  className="min-h-[104px] w-full resize-none bg-transparent px-3 py-2 text-[19px] leading-snug tracking-[-0.01em] text-white outline-none placeholder:text-white/35" />
                <div className="flex items-center gap-2 px-1 pb-1">
                  <VoiceButton onText={(t) => setText(t)} />
                  <span className="ml-1 hidden text-[13px] text-white/40 sm:inline">Speak or type · {text.length}/300</span>
                  <MorphButton state={busy === 'draft' ? 'loading' : 'idle'} disabled={text.trim().length < 8} onClick={draft} className="ml-auto h-11 rounded-full !bg-[#7c5cff] px-5 text-[15px] !text-white"
                    labels={{ idle: <>Write fair rules<ArrowRightIcon /></>, loading: 'Writing fair rules…', done: '✓ Written' }} />
                </div>
              </div>
              <div className="mx-auto mt-4 flex max-w-[760px] flex-wrap items-center justify-center gap-2">
                <span className="text-[13px] text-white/45">Try</span>
                {IDEAS.map((i) => <button key={i} onClick={() => setText(i)} className="press min-h-9 rounded-full bg-white/[.06] px-3.5 py-1.5 text-left text-[13.5px] text-white/75 ring-1 ring-white/10 hover:text-white">{i}</button>)}
              </div>
              <div className="mx-auto mt-12 max-w-[760px]">
                <h2 className="mb-3 flex items-center gap-3 text-[14px] font-medium text-white/80">When do we find out?<span className="flex gap-1.5" aria-hidden>{['#7c5cff', '#3b82f6', '#ec4899', '#4ade80'].map((c) => <i key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}</span></h2>
                <Segmented id="when" value={when} onChange={setWhen} options={WHEN.map((w) => ({ value: w.id, label: w.label }))} className="max-w-full flex-wrap" />
                {when === 'pick' ? <input type="datetime-local" value={picked} min={toLocalInput(new Date(Date.now() + 6 * 60e3))} onChange={(e) => setPicked(e.target.value)} className={clsx(inputCls, 'mt-3 h-12 max-w-xs')} aria-label="Deadline date and time" /> : null}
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
              <div className={clsx('card relative space-y-5 p-5 sm:p-6', busy === 'lock' && !locked && 'beam', locked !== null && 'scan')}>
                <Field i={0} label="Question"><textarea rows={2} className={clsx(inputCls, 'resize-none text-[17px] font-semibold')} value={card.question} onChange={(e) => upd({ question: e.target.value })} /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field i={1} label="Yes means"><textarea rows={3} className={clsx(inputCls, 'resize-none bg-yes-soft')} value={card.yes_means} onChange={(e) => upd({ yes_means: e.target.value })} /></Field>
                  <Field i={2} label="No means"><textarea rows={3} className={clsx(inputCls, 'resize-none bg-no-soft')} value={card.no_means} onChange={(e) => upd({ no_means: e.target.value })} /></Field>
                </div>
                <div>
                  <span className="eyebrow mb-2 block">Where the referee looks</span>
                  <div className="space-y-2">
                    {card.sources.map((s, i) => (
                      <div key={i} className="flex gap-2">
                        <input aria-label={`Source ${i + 1} address`} className={clsx(inputCls, 'h-12 py-0 text-[15px]')} value={s.url} onChange={(e) => upd({ sources: card.sources.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} />
                        <button onClick={() => upd({ sources: card.sources.filter((_, j) => j !== i) })} className="press grid size-12 shrink-0 place-items-center rounded-[14px] bg-well text-muted hover:text-no" aria-label={`Remove source ${i + 1}`}><Trash2 className="size-5" /></button>
                      </div>
                    ))}
                    {card.sources.length < 3 ? <button onClick={() => upd({ sources: [...card.sources, { name: '', url: 'https://' }] })} className="press inline-flex h-11 items-center gap-2 rounded-full px-3 text-[15px] font-semibold text-accent hover:bg-accent-soft"><Plus className="size-4" aria-hidden />Add a source</button> : null}
                  </div>
                </div>
                <Field i={4} label="If it is unclear"><textarea rows={2} className={clsx(inputCls, 'resize-none')} value={card.unclear_rule} onChange={(e) => upd({ unclear_rule: e.target.value })} /></Field>
                <Field i={5} label="Topic">
                  <div className="flex flex-wrap gap-2">{CATS.map((c) => <button key={c} onClick={() => upd({ category: c })} aria-pressed={card.category === c} className={clsx('press h-10 rounded-full px-4 text-[15px] font-medium', card.category === c ? 'bg-ink text-page' : 'bg-well text-ink-2')}>{c}</button>)}</div>
                </Field>
              </div>
              <div className="sticky bottom-24 mt-5 lg:bottom-6">
                {locked !== null ? (
                  <div className="card flex items-center gap-4 p-5" role="status" aria-live="polite">
                    <motion.span initial={{ scale: 0.3, rotate: -25, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5, visualDuration: 0.45 }}
                      className="squircle grid size-12 shrink-0 place-items-center bg-yes text-on-accent [--r-lg:14px]"><Lock className="size-6" aria-hidden /></motion.span>
                    <div className="min-w-0">
                      <p className="text-[16px] font-semibold">Rules locked on Solana</p>
                      <p className="mt-0.5 truncate font-mono text-[12.5px] text-muted">fingerprint <TypeHash text={locked || 'saved'} /></p>
                    </div>
                  </div>
                ) : busy === 'lock' ? (
                  <div className="card p-5" role="status" aria-live="polite">
                    <p className="eyebrow">Locking</p>
                    <AnimatePresence mode="wait"><motion.p key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="mt-1.5 text-[16px] font-semibold">{LOCK_STEPS[step]}</motion.p></AnimatePresence>
                    <div className="mt-3 flex gap-1.5" aria-hidden>{LOCK_STEPS.map((_, i) => <span key={i} className={clsx('h-1 flex-1 rounded-full transition-colors duration-300', i <= step ? 'bg-accent' : 'bg-well')} />)}</div>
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
        {card ? <HowItWorks locked /> : null}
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
      <div className="sticky top-24 rounded-[24px] bg-card p-6 shadow-[var(--shadow-soft)]">
        <p className="eyebrow">What happens next</p>
        <ol className="relative mt-5 space-y-5">
          <span className="absolute bottom-3 left-[19px] top-3 w-px bg-line" aria-hidden />
          {STEPS.map((s, i) => {
            const on = locked ? i <= 1 : i === 0;
            return (
              <motion.li key={s.t} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * i }} className="relative flex gap-3.5">
                <span className={clsx('squircle relative z-10 grid size-10 shrink-0 place-items-center [--r-lg:12px]', on ? 'bg-accent text-on-accent' : 'bg-raised text-muted')}><s.icon className="size-[18px]" aria-hidden /></span>
                <div className="min-w-0 pt-0.5">
                  <p className={clsx('text-[15px] font-semibold', on ? 'text-ink' : 'text-ink-2')}>{s.t}</p>
                  <p className="mt-0.5 text-[13.5px] leading-relaxed text-muted">{s.d}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>
        <p className="mt-6 rounded-[14px] bg-well p-3.5 font-mono text-[12px] leading-relaxed text-muted">Practice money on Solana devnet. Free to ask: we pay every network fee.</p>
      </div>
    </aside>
  );
}

function TypeHash({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => { let i = 0; const t = setInterval(() => { i += 2; setN(i); if (i >= text.length) clearInterval(t); }, 30); return () => clearInterval(t); }, [text]);
  return <span className="text-ink-2">{text.slice(0, n)}</span>;
}

const ChevronRightIcon = () => <ChevronRight className="size-3.5" glow={false} />;
const ArrowRightIcon = () => <ArrowRight className="size-4" glow={false} />;
