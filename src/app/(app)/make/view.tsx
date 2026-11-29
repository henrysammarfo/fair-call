'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, ArrowUpRight, Check, Clock, CloudSun, ExternalLink, IconTile, Lightbulb, Lock, Pencil, Plus, ShieldCheck, Trash2, TrendingUp, Trophy, X } from '@/components/icons';
import { LogoMark } from '@/components/Logo';
import { NeedSignIn } from '@/components/NeedSignIn';
import { VoiceButton } from '@/components/VoiceButton';
import { useToast } from '@/components/Toast';
import { api } from '@/lib/client/api';
import type { RuleCard } from '@/lib/client/types';
const CLUSTER = process.env.NEXT_PUBLIC_SOLANA_CLUSTER || 'devnet';
const txLink = (sig: string) => `https://explorer.solana.com/tx/${sig}?cluster=${CLUSTER === 'localnet' ? 'custom&customUrl=http%3A%2F%2F127.0.0.1%3A8899' : CLUSTER}`;

/* /make works like Pocket's chat: you type or say a question, the referee answers live (streamed), and the rules
   come back as an approval card you can approve, edit or cancel. Approving locks the rules' fingerprint on Solana. */

const WHEN = [
  { id: '10m', label: '5 min', ms: 6.5 * 60e3 }, { id: '1h', label: '1 hour', ms: 3600e3 },
  { id: '1d', label: '1 day', ms: 86400e3 }, { id: '1w', label: '1 week', ms: 7 * 86400e3 }, { id: 'pick', label: 'Pick a date', ms: 0 },
];
const IDEAS = [
  { q: 'Will it rain in Accra tomorrow?', c: 'Weather', I: CloudSun },
  { q: 'Will Bitcoin close above 100,000 dollars on Friday?', c: 'Money', I: TrendingUp },
  { q: 'Will Arsenal beat Chelsea this weekend?', c: 'Sport', I: Trophy },
];
const CATS = ['Money', 'Tech', 'Sport', 'World', 'Weather', 'Culture'];
const LOCK_STEPS = ['Saving your rules', 'Writing their fingerprint to Solana', 'Opening the market'];
const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const fmtWhen = (d: Date) => d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' GMT';

type CardState = 'pending' | 'editing' | 'locking' | 'locked' | 'cancelled';
type Msg =
  | { id: number; role: 'me'; text: string; voice?: boolean }
  | { id: number; role: 'ref'; text: string; status: string; streaming: boolean; error?: string; card?: RuleCard; deadline: string; state: CardState; step: number; slug?: string; hash?: string; sig?: string | null };

async function* sse(res: Response) {
  const rd = res.body!.getReader(); const dec = new TextDecoder(); let buf = '';
  for (;;) {
    const { value, done } = await rd.read(); if (done) return;
    buf += dec.decode(value, { stream: true }); let i;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const raw = buf.slice(0, i); buf = buf.slice(i + 2);
      const ev = /^event: (.+)$/m.exec(raw)?.[1]; const data = /^data: (.+)$/m.exec(raw)?.[1];
      if (ev && data) yield { ev, data: JSON.parse(data) };
    }
  }
}

export function MakeView() {
  const router = useRouter(); const toast = useToast();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [when, setWhen] = useState('1d');
  const [picked, setPicked] = useState(() => toLocalInput(new Date(Date.now() + 3 * 86400e3)));
  const [busy, setBusy] = useState(false);
  const idRef = useRef(1); const endRef = useRef<HTMLDivElement>(null); const ta = useRef<HTMLTextAreaElement>(null);
  const deadline = () => { const w = WHEN.find((x) => x.id === when)!; return w.ms ? new Date(Date.now() + w.ms) : new Date(picked); };
  const patch = (id: number, p: Partial<Extract<Msg, { role: 'ref' }>>) => setMsgs((m) => m.map((x) => (x.id === id && x.role === 'ref' ? { ...x, ...p } : x)));
  useEffect(() => { if (msgs.length) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs]);
  useEffect(() => { const t = ta.current; if (!t) return; t.style.height = '0px'; t.style.height = Math.min(160, t.scrollHeight) + 'px'; }, [text]);

  async function send(raw: string, voice = false) {
    const q = raw.trim(); if (!q || busy) return;
    if (q.length < 8) { toast('Write a bit more. A good question has a clear yes or no answer.', 'bad'); return; }
    const dl = deadline();
    const me = { id: idRef.current++, role: 'me' as const, text: q, voice };
    const ref: Msg = { id: idRef.current++, role: 'ref', text: '', status: 'Reading your question', streaming: true, deadline: dl.toISOString(), state: 'pending', step: 0 };
    setMsgs((m) => [...m, me, ref]); setText(''); setBusy(true);
    try {
      const res = await fetch('/api/rules/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question: q, deadline: dl.toISOString() }) });
      if (!res.ok || !res.body) { const j = await res.json().catch(() => ({})); throw new Error(j.error || 'The referee is busy. Try again.'); }
      let acc = '';
      for await (const { ev, data } of sse(res)) {
        if (ev === 'delta') { const first = !acc; acc += data.text; patch(ref.id, first ? { text: acc, status: 'Answering live' } : { text: acc }); }
        else if (ev === 'status') patch(ref.id, { status: data.text });
        else if (ev === 'card') patch(ref.id, { card: data.card as RuleCard, status: 'Rules ready for you' });
        else if (ev === 'error') patch(ref.id, { error: data.message });
      }
      patch(ref.id, { streaming: false });
    } catch (e) { patch(ref.id, { streaming: false, error: (e as Error).message }); }
    finally { setBusy(false); }
  }

  async function approve(m: Extract<Msg, { role: 'ref' }>) {
    if (!m.card) return;
    let dl = new Date(m.deadline);
    if (dl.getTime() < Date.now() + 5.5 * 60e3) dl = new Date(Date.now() + 6.5 * 60e3); // a short deadline may have passed while editing
    patch(m.id, { state: 'locking', step: 0 });
    const t = setInterval(() => setMsgs((all) => all.map((x) => (x.id === m.id && x.role === 'ref' ? { ...x, step: Math.min(x.step + 1, LOCK_STEPS.length - 1) } : x))), 2200);
    try {
      const r = await api<{ slug: string; rule_hash?: string; lock_sig?: string | null }>('/api/markets', { method: 'POST', json: { ...m.card, deadline: dl.toISOString() } });
      clearInterval(t);
      patch(m.id, { state: 'locked', slug: r.slug, hash: r.rule_hash ?? '', sig: r.lock_sig ?? null });
      toast('Locked. Your question is live.');
    } catch (e) { clearInterval(t); patch(m.id, { state: 'pending' }); toast((e as Error).message, 'bad'); }
  }

  const empty = msgs.length === 0;
  return (
    <NeedSignIn next="/make" why="Sign in to ask a question. It takes a few seconds with Google or your email.">
      <div className="mx-auto flex min-h-[calc(100dvh-64px-20px-140px)] max-w-[820px] flex-col lg:min-h-[calc(100dvh-64px-48px)]">
        <AnimatePresence initial={false}>
          {empty ? (
            <motion.section key="intro" exit={{ opacity: 0, height: 0, marginBottom: 0 }} transition={{ duration: 0.3 }} className="film-aura on-art relative -mx-1 mb-5 overflow-hidden rounded-[28px] px-5 pb-6 pt-7 text-white sm:px-8 sm:pt-10">
              <p className="inline-flex h-9 items-center gap-2 rounded-full bg-black/25 pl-1 pr-3.5 text-[12.5px] text-white/90 ring-1 ring-white/15 backdrop-blur"><LogoMark className="size-7" />Referee desk · live</p>
              <h1 className="mt-5 text-[40px] font-medium leading-[1] tracking-[-0.04em] sm:text-[56px]">Ask a question.<br /><span className="text-white/60">Get fair rules.</span></h1>
              <p className="mt-3 max-w-[520px] text-[15.5px] leading-[1.5] text-white/80">Type it or say it. The referee answers live, then hands you the rules to approve. Approving locks them on Solana.</p>
              <div className="mt-6 grid gap-2 sm:grid-cols-3">
                {IDEAS.map(({ q, c, I: Ic }) => (
                  <button key={q} onClick={() => send(q)} disabled={busy} className="press flex items-center gap-3 rounded-[16px] bg-black/25 p-2.5 pr-3 text-left ring-1 ring-white/15 backdrop-blur hover:bg-black/35">
                    <IconTile className="!size-10 !rounded-[12px] [&>svg]:!size-[18px]"><Ic /></IconTile>
                    <span className="min-w-0 flex-1"><span className="block font-mono text-[10px] uppercase tracking-[.1em] text-white/65">{c}</span><span className="line-clamp-2 block text-[14px] leading-snug text-white">{q}</span></span>
                  </button>
                ))}
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>

        <div className="flex-1 space-y-5 pb-4" aria-live="polite">
          {msgs.map((m) => m.role === 'me' ? (
            <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
              <div className="mk-me max-w-[85%] rounded-[22px] rounded-br-[8px] px-4 py-3 text-[15.5px] leading-snug">{m.text}{m.voice ? <span className="mt-1 block text-[11.5px] opacity-70">Heard your voice</span> : null}</div>
            </motion.div>
          ) : (
            <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
              <LogoMark className="mt-0.5 size-9 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">Referee<span className="mk-status inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium">{m.streaming ? <i className="mk-pulse size-1.5 rounded-full" /> : <Check className="size-3" glow={false} />}{m.error ? 'Stopped' : m.status}</span></p>
                {m.text || m.streaming ? <p className="mt-1.5 text-[15.5px] leading-[1.55] text-ink-2">{m.text}{m.streaming && !m.card ? <span className="mk-caret" aria-hidden /> : null}</p> : null}
                {m.error ? <p role="alert" className="mt-2 rounded-[14px] bg-no-soft px-3.5 py-2.5 text-[14.5px] text-no">{m.error}</p> : null}
                {m.card ? <Approval m={m} onApprove={() => approve(m)} onEdit={() => patch(m.id, { state: m.state === 'editing' ? 'pending' : 'editing' })} onCancel={() => patch(m.id, { state: 'cancelled' })} onChange={(c) => patch(m.id, { card: c })} onOpen={() => m.slug && router.push(`/markets/${m.slug}`)} /> : null}
              </div>
            </motion.div>
          ))}
          <div ref={endRef} className="scroll-mb-[200px] lg:scroll-mb-[180px]" />
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="mk-composer sticky bottom-[calc(max(env(safe-area-inset-bottom),10px)+59px+10px)] z-20 rounded-[24px] p-2 lg:bottom-5">
          <div className="flex items-center gap-1.5 overflow-x-auto px-1.5 pb-2 pt-1 [scrollbar-width:none]" role="radiogroup" aria-label="When do we find out?">
            <Clock className="mr-0.5 size-4 shrink-0 text-muted" glow={false} aria-hidden />
            {WHEN.map((w) => <button type="button" key={w.id} role="radio" aria-checked={when === w.id} onClick={() => setWhen(w.id)} className={clsx('h-7 shrink-0 rounded-full px-2.5 text-[12.5px] font-medium', when === w.id ? 'mk-when-on' : 'text-muted hover:text-ink')}>{w.label}</button>)}
            {when === 'pick' ? <input type="datetime-local" value={picked} min={toLocalInput(new Date(Date.now() + 6 * 60e3))} onChange={(e) => setPicked(e.target.value)} className="h-7 shrink-0 rounded-full bg-well px-2 text-[12.5px] text-ink outline-none" aria-label="Deadline date and time" /> : null}
          </div>
          <div className="flex items-end gap-2">
            <label htmlFor="q" className="sr-only">Your question</label>
            <textarea id="q" ref={ta} rows={1} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask a yes or no question…"
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text); } }}
              className="max-h-40 min-h-12 flex-1 resize-none bg-transparent px-3 py-3 text-[16.5px] leading-snug text-ink outline-none placeholder:text-faint" />
            <VoiceButton onText={(t) => { const v = t.trim(); if (v.length >= 12) send(v, true); else { setText(v); ta.current?.focus(); toast(v ? 'Heard you. Add a little more, then send.' : 'We did not catch that. Try again or type it.', v ? 'ok' : 'bad'); } }} />
            <button type="submit" aria-label="Send" disabled={busy || text.trim().length < 8} className="mk-send press grid size-12 shrink-0 place-items-center rounded-full disabled:opacity-35"><ArrowUp className="size-5" glow={false} /></button>
          </div>
          <p className="px-3 pb-1 pt-1.5 text-[11.5px] text-faint">USDC (Circle devnet) or FCALL on Solana devnet. Nothing is locked until you approve.</p>
        </form>
      </div>
    </NeedSignIn>
  );
}

function Cell({ k, children }: { k: string; children: React.ReactNode }) {
  return <div className="mk-cell grid gap-1 px-4 py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-4"><p className="font-mono text-[10.5px] uppercase tracking-[.1em] text-muted sm:pt-0.5">{k}</p><div className="min-w-0 text-[14.5px] leading-[1.5] text-ink">{children}</div></div>;
}
/* Pocket-style approval card: title + check chip, labelled cells, then Cancel · Edit · Approve. */
function Approval({ m, onApprove, onEdit, onCancel, onChange, onOpen }: { m: Extract<Msg, { role: 'ref' }>; onApprove: () => void; onEdit: () => void; onCancel: () => void; onChange: (c: RuleCard) => void; onOpen: () => void }) {
  const c = m.card!; const editing = m.state === 'editing'; const done = m.state === 'locked'; const off = m.state === 'cancelled';
  const upd = (p: Partial<RuleCard>) => onChange({ ...c, ...p });
  const inp = 'w-full rounded-[12px] bg-well px-3 py-2 text-[15px] leading-snug text-ink outline-none ring-1 ring-line focus-visible:ring-accent';
  return (
    <motion.section initial={{ opacity: 0, y: 10, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .35, ease: [0.23, 1, 0.32, 1] }} aria-label="Market rules for your approval"
      className={clsx('mk-card mt-3 overflow-hidden rounded-[22px]', off && 'opacity-60')}>
      <div className="flex items-center gap-2 px-4 pb-2 pt-3.5">
        <p className="text-[16px] font-semibold text-ink">Market rules</p>
        {done ? <span className="mk-chip-ok ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium"><Lock className="size-3.5" glow={false} />Locked on Solana</span>
          : off ? <span className="ml-auto rounded-full bg-well px-2.5 py-1 text-[12px] font-medium text-muted">Cancelled</span>
          : c.flags.length ? <span className="mk-chip-warn ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium"><Lightbulb className="size-3.5" glow={false} />{c.flags.length} {c.flags.length === 1 ? 'word' : 'words'} tightened</span>
          : <span className="mk-chip-ok ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium"><ShieldCheck className="size-3.5" glow={false} />Clear yes or no</span>}
      </div>
      <p className="px-4 pb-3 text-[12.5px] text-muted">{done ? 'Nobody can change these rules now.' : 'Nothing is locked until you approve.'}</p>
      <Cell k="Question">{editing ? <textarea rows={2} className={clsx(inp, 'resize-none font-semibold')} value={c.question} onChange={(e) => upd({ question: e.target.value })} /> : <b className="font-semibold">{c.question}</b>}</Cell>
      <Cell k="Yes means">{editing ? <textarea rows={2} className={clsx(inp, 'resize-none')} value={c.yes_means} onChange={(e) => upd({ yes_means: e.target.value })} /> : <span><i className="mr-2 inline-block size-2 rounded-full bg-yes align-middle" />{c.yes_means}</span>}</Cell>
      <Cell k="No means">{editing ? <textarea rows={2} className={clsx(inp, 'resize-none')} value={c.no_means} onChange={(e) => upd({ no_means: e.target.value })} /> : <span><i className="mr-2 inline-block size-2 rounded-full bg-no align-middle" />{c.no_means}</span>}</Cell>
      <Cell k="If unclear">{editing ? <textarea rows={2} className={clsx(inp, 'resize-none')} value={c.unclear_rule} onChange={(e) => upd({ unclear_rule: e.target.value })} /> : c.unclear_rule}</Cell>
      <Cell k="Sources">
        {editing ? (
          <div className="space-y-2">
            {c.sources.map((s, i) => <div key={i} className="flex gap-2"><input aria-label={`Source ${i + 1} address`} className={inp} value={s.url} onChange={(e) => upd({ sources: c.sources.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} /><button type="button" onClick={() => upd({ sources: c.sources.filter((_, j) => j !== i) })} className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-well text-muted hover:text-no" aria-label={`Remove source ${i + 1}`}><Trash2 className="size-4" /></button></div>)}
            {c.sources.length < 3 ? <button type="button" onClick={() => upd({ sources: [...c.sources, { name: '', url: 'https://' }] })} className="inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-[14px] font-semibold text-accent-ink"><Plus className="size-4" />Add a source</button> : null}
          </div>
        ) : (
          <ul className="space-y-1">{c.sources.map((s) => { let h = s.url; try { h = new URL(s.url).hostname.replace(/^www\./, ''); } catch {} return <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer noopener" className="inline-flex max-w-full items-center gap-1 text-accent-ink underline-offset-2 hover:underline"><span className="truncate">{s.name || h}</span><span className="shrink-0 text-muted">· {h}</span><ExternalLink className="size-3 shrink-0" glow={false} /></a></li>; })}</ul>
        )}
      </Cell>
      <Cell k="Topic">{editing ? <div className="flex flex-wrap gap-1.5">{CATS.map((x) => <button type="button" key={x} onClick={() => upd({ category: x })} aria-pressed={c.category === x} className={clsx('h-8 rounded-full px-3 text-[13.5px] font-medium', c.category === x ? 'bg-ink text-page' : 'bg-well text-ink-2')}>{x}</button>)}</div> : c.category}</Cell>
      <Cell k="Deadline">{fmtWhen(new Date(m.deadline))}</Cell>
      <Cell k="Bet with">{done ? <span className="inline-flex items-center gap-2"><img src={c.token === 'FCALL' ? '/tokens/fcall.png' : '/tokens/usdc.svg'} alt="" className="size-5" />{c.token === 'FCALL' ? 'FCALL (Fair Call token)' : 'USDC (Circle devnet)'}</span> : <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Token for this market">{(['USDC', 'FCALL'] as const).map((t) => { const on = (c.token ?? 'USDC') === t; return <button type="button" key={t} role="radio" aria-checked={on} onClick={() => upd({ token: t })} className={clsx('inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-medium', on ? 'bg-ink text-page' : 'bg-well text-ink-2')}><img src={t === 'FCALL' ? '/tokens/fcall.png' : '/tokens/usdc.svg'} alt="" className="size-5" />{t === 'FCALL' ? 'FCALL' : 'USDC (Circle devnet)'}</button>; })}</div>}</Cell>
      {c.flags.length && !done ? <div className="mk-cell px-4 py-3"><ul className="space-y-1.5 text-[13.5px] leading-snug text-ink-2">{c.flags.map((f, i) => <li key={i}><b className="font-semibold text-ink">&ldquo;{f.words}&rdquo;</b> {f.why} <span className="text-muted">Now: {f.better}</span></li>)}</ul></div> : null}

      <div className="mk-cell p-3">
        {done ? (
          <div className="flex flex-wrap items-center gap-3 px-1">
            <span className="mk-chip-ok grid size-10 place-items-center rounded-full"><Lock className="size-5" glow={false} /></span>
            <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold text-ink">Rules locked. Betting is open.</p><p className="truncate font-mono text-[12px] text-muted">fingerprint {m.hash?.slice(0, 18)}…</p></div>
            {m.sig ? <a href={txLink(m.sig)} target="_blank" rel="noreferrer noopener" className="inline-flex h-10 items-center gap-1 rounded-full bg-well px-3.5 text-[13.5px] font-medium text-ink">Receipt<ArrowUpRight className="size-3.5" glow={false} /></a> : null}
            <button onClick={onOpen} className="mk-send inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold">Open market<ArrowUpRight className="size-4" glow={false} /></button>
          </div>
        ) : m.state === 'locking' ? (
          <div className="px-1 py-1" role="status">
            <p className="text-[14.5px] font-semibold text-ink">{LOCK_STEPS[m.step]}…</p>
            <div className="mt-2.5 flex gap-1.5" aria-hidden>{LOCK_STEPS.map((_, i) => <span key={i} className={clsx('h-1 flex-1 rounded-full transition-colors duration-300', i <= m.step ? 'bg-accent' : 'bg-well')} />)}</div>
          </div>
        ) : off ? (
          <p className="px-1 py-1 text-[14px] text-muted">Cancelled. Ask another question below.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-[auto_auto_1fr]">
            <button onClick={onCancel} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-well px-4 text-[14.5px] font-medium text-ink-2"><X className="size-4" glow={false} />Cancel</button>
            <button onClick={onEdit} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-well px-4 text-[14.5px] font-medium text-ink"><Pencil className="size-4" glow={false} />{editing ? 'Done' : 'Edit'}</button>
            <button onClick={onApprove} className="mk-send order-first col-span-2 inline-flex h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[15px] font-semibold sm:order-none sm:col-span-1 sm:h-11 sm:text-[14.5px]"><Lock className="size-4" glow={false} />Approve and lock</button>
          </div>
        )}
      </div>
    </motion.section>
  );
}
