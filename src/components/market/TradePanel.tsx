'use client';
import { useState } from 'react';
import clsx from 'clsx';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Wallet } from '@/components/icons';
import { useToast } from '@/components/Toast';
import { MorphButton, RollingNumber, springSnappy, type MorphState } from '@/components/motion';
import { api, money, pct } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import type { Market, Position } from '@/lib/client/types';
import { bettingClosesAt, MIN_BET } from '@/lib/rules';

const ADD_USDC = [1, 2, 5], ADD_FCALL = [5, 10, 25];

/** The bet ticket: pick a side, set an amount, see what you could win, place it. Every state says what is happening. */
export function TradePanel({ m, onDone, initialSide = 'yes' }: { m: Market; pos?: Position | undefined; onDone: () => void; initialSide?: 'yes' | 'no' }) {
  const { me, reload } = useSession();
  const toast = useToast();
  const [side, setSide] = useState<'yes' | 'no'>(initialSide);
  const [amount, setAmount] = useState('1');
  const [state, setState] = useState<MorphState>('idle');
  const [err, setErr] = useState('');
  const yesPct = pct(m.price_yes_bps);
  const n = Math.round((Number(amount) || 0) * 100) / 100;
  // Winners share the whole pot in proportion to their stake (the program's claim rule).
  const py = Number(m.pool_yes ?? 0) / 1e6, pn = Number(m.pool_no ?? 0) / 1e6;
  const mine = side === 'yes' ? py : pn;
  const price = Math.min(0.99, Math.max(0.01, side === 'yes' ? m.price_yes_bps / 10000 : 1 - m.price_yes_bps / 10000));
  const payout = n <= 0 ? 0 : py + pn > 0 ? (n * (py + pn + n)) / (mine + n) : n / price;
  const fc = m.token === 'FCALL'; const T = fc ? 'FCALL' : 'USDC'; const ADD = fc ? ADD_FCALL : ADD_USDC;
  const bal = me ? Number(fc ? me.fcall ?? '0' : me.balance) / 1e6 : 0;
  const closesAt = bettingClosesAt(m.created_at, m.deadline); const closed = Date.now() >= closesAt;
  const closeTxt = new Date(closesAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const reason = closed ? 'Betting has closed' : n <= 0 ? 'Enter an amount' : n < MIN_BET ? `The smallest bet is ${MIN_BET} ${T}` : n > bal ? `Not enough ${T}` : n > 1000 ? `The largest bet is 1,000 ${T}` : '';
  const sideWord = side === 'yes' ? 'Yes' : 'No';

  async function run() {
    if (reason) return;
    setErr(''); setState('loading');
    try {
      const r = await api<{ link?: string }>(`/api/markets/${m.slug}/trade`, { method: 'POST', json: { side, action: 'buy', amount: n } });
      setState('done');
      toast(`You bet ${n} ${T} on ${sideWord}`, 'ok', r.link ? { href: r.link, label: 'View receipt' } : undefined);
      await Promise.all([reload(), onDone()]);
      setTimeout(() => setState('idle'), 1800);
    } catch (e) { setState('error'); setErr((e as Error).message || 'That bet did not go through. Try again.'); setTimeout(() => setState('idle'), 1600); }
  }

  if (!me) return (
    <div>
      <div className="squircle mb-4 grid size-12 place-items-center bg-accent-soft text-accent [--r-lg:14px]"><Wallet className="size-6" aria-hidden /></div>
      <h2 className="text-[18px] font-semibold">Sign in to bet</h2>
      <p className="mb-5 mt-1 text-[14.5px] text-muted">You get 2 USDC (Circle devnet) to start, and can add more from Circle&apos;s faucet. No wallet needed.</p>
      <Link href={`/login?next=/markets/${m.slug}`} className="press inline-flex h-12 w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-page">Sign in to bet</Link>
    </div>
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="eyebrow">Place a bet</p>
        <p className="font-mono text-[11px] text-muted">Balance <span className="num text-ink-2">{money(fc ? me.fcall ?? '0' : me.balance)} {T}</span></p>
      </div>

      <div role="radiogroup" aria-label="Your answer" className="grid grid-cols-2 gap-1 rounded-[18px] bg-well p-1">
        {(['yes', 'no'] as const).map((s) => {
          const on = side === s;
          return (
            <button key={s} role="radio" aria-checked={on} onClick={() => setSide(s)}
              className={clsx('relative h-[52px] rounded-[14px] text-[16px] font-semibold transition-colors duration-150', on ? 'text-on-accent' : s === 'yes' ? 'text-yes hover:bg-yes-soft' : 'text-no hover:bg-no-soft')}>
              {on && <motion.span layoutId={`side-${m.slug}`} transition={springSnappy} className={clsx('absolute inset-0 rounded-[14px]', s === 'yes' ? 'bg-yes' : 'bg-no')} />}
              <span className="relative">{s === 'yes' ? 'Yes' : 'No'} <span className="num opacity-90">{s === 'yes' ? yesPct : 100 - yesPct}%</span></span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 rounded-[18px] bg-well p-4 focus-within:shadow-[inset_0_0_0_1px_var(--c-accent)]">
        <label htmlFor="amt" className="eyebrow">Amount</label>
        <div className="mt-2 flex items-baseline">
          <span className="num mr-2 text-[16px] font-semibold leading-none text-faint">{T}</span>
          <input id="amt" inputMode="decimal" autoComplete="off" value={amount} aria-describedby="amt-hint"
            onChange={(e) => { setErr(''); setAmount(e.target.value.replace(/[^0-9.]/g, '').slice(0, 7)); }}
            className="num w-full min-w-0 bg-transparent pl-1 text-[40px] font-semibold leading-none tracking-[-0.03em] outline-none" />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {ADD.map((q) => <button key={q} onClick={() => setAmount(String(Math.round(((Number(amount) || 0) + q) * 100) / 100))} className="press num h-9 rounded-full bg-raised px-3.5 text-[13px] font-semibold text-ink-2 shadow-[var(--shadow-soft)] hover:text-ink">+${q}</button>)}
          <button onClick={() => setAmount(String(Math.floor(Math.min(bal, 1000))))} className="press h-9 rounded-full bg-raised px-3.5 text-[13px] font-semibold text-ink-2 shadow-[var(--shadow-soft)] hover:text-ink">Max</button>
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between px-1">
        <span className="text-[14px] text-muted">To win</span>
        <span className={clsx('display text-[28px] font-semibold tracking-[-0.03em]', side === 'yes' ? 'text-yes' : 'text-no')}><RollingNumber value={payout} format={(x) => x.toFixed(2)} /> <span className="text-[15px]">{T}</span></span>
      </div>
      <p id="amt-hint" className="px-1 text-[12.5px] text-muted">{n > 0 && payout > 0 ? `If ${sideWord} is right and nobody else bets. Winners share the pot.` : 'Winners share the pot in proportion to what they put in.'}</p>

      {bal < 1 ? (
        <Link href={fc ? '/me?add=fcall' : '/me?add=usdc'} className="press mt-4 flex h-14 w-full items-center justify-center rounded-full bg-ink text-[16px] font-semibold text-page">{fc ? 'Get free FCALL' : 'Add USDC'}</Link>
      ) : <MorphButton state={state} tone={side} disabled={!!reason} onClick={run} className="mt-4 h-14 w-full rounded-full text-[16px]"
        labels={{ idle: reason || `Bet ${sideWord} · ${n} ${T}`, loading: 'Placing…', done: '✓ Bet placed', error: 'Not placed' }} />}
      {err ? <p role="alert" className="mt-2 text-center text-[13.5px] font-medium text-no">{err}</p> : null}
      <p className="mt-3 text-center font-mono text-[11px] text-muted">{fc ? 'FCALL, the Fair Call devnet token' : 'USDC (Circle devnet)'} on Solana · no fees · bets stay in until the verdict</p>
      <p className="mt-1 text-center font-mono text-[11px] text-muted">{closed ? 'Betting has closed. The referees decide after the deadline.' : `Betting closes at ${closeTxt}, before the deadline, so nobody can bet on a known answer.`}</p>
    </div>
  );
}
