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
import { explorer, type Market } from '@/lib/client/types';
import { estimatePayout } from '@/lib/ticket-math';
import { waitForSolflare, connect, signAndSend, isPhone, openInSolflare } from '@/lib/client/wallet';

const CHIPS = [1, 2, 5];
const MIN_BET = 1, MAX_BET = 250;

/** The bet ticket: pick a side, set an amount, see what you could win, place it. Every state says what is happening.
 *  Ticket: a stake is pm-AMM bet_commit. Ticket wallets stake server side; Solflare signs the same instruction itself. */
export function TradePanel({ m, onDone, initialSide = 'yes' }: { m: Market; onDone: () => void; initialSide?: 'yes' | 'no' }) {
  const { me, reload } = useSession();
  const toast = useToast();
  const t = m.ticket;
  const [side, setSide] = useState<'yes' | 'no'>(initialSide);
  const [amount, setAmount] = useState('1');
  const [state, setState] = useState<MorphState>('idle');
  const [err, setErr] = useState('');
  const yesPct = pct(m.price_yes_bps);
  const n = Math.round((Number(amount) || 0) * 100) / 100;
  const micro = BigInt(Math.round(n * 1e6));
  // pm-AMM claim_bet: pot x your stake / that side's total (before anyone else stakes or trades).
  const payout = n <= 0 ? 0 : Number(estimatePayout(BigInt(t.yesTotal), BigInt(t.noTotal), side, micro)) / 1e6;
  const T = 'USDC';
  const bal = me ? Number(me.balance) / 1e6 : 0;
  const closesAt = new Date(t.closesAt).getTime(); const closed = Date.now() >= closesAt || t.status !== 'open';
  const closeTxt = new Date(closesAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
  const reason = closed ? 'Staking has closed' : n <= 0 ? 'Enter an amount' : n < MIN_BET ? `The smallest stake is ${MIN_BET} ${T}` : n > bal ? `Not enough ${T}` : n > MAX_BET ? `The largest stake is ${MAX_BET} ${T}` : '';
  const sideWord = side === 'yes' ? 'Yes' : 'No';

  async function run() {
    if (reason || !me) return;
    setErr(''); setState('loading');
    try {
      let sig: string;
      if (me.signsWith === 'solflare') {
        const w = await waitForSolflare();
        if (!w) { if (isPhone()) { openInSolflare(); setState('idle'); return; } throw new Error('Open Solflare to sign this stake.'); }
        const acc = await connect(w);
        if (acc.address !== me.user.wallet) throw new Error('Solflare is on a different account from the one you signed in with.');
        const { tx } = await api<{ tx: string }>(`/api/tickets/${t.slug}/stake-tx`, { method: 'POST', json: { side, amountMicro: Number(micro) } });
        sig = await signAndSend(w, acc, tx);
        for (let i = 0; i < 8; i++) {
          try { await api(`/api/tickets/${t.slug}/stake-confirm`, { method: 'POST', json: { sig } }); break; }
          catch (e) { if (i === 7) throw e; await new Promise((r) => setTimeout(r, 1500)); }
        }
      } else {
        sig = (await api<{ sig: string }>(`/api/tickets/${t.slug}/stake`, { method: 'POST', json: { side, amountMicro: Number(micro) } })).sig;
      }
      setState('done');
      toast(`You staked ${n} ${T} on ${sideWord}`, 'ok', { href: explorer('tx', sig), label: 'View receipt' });
      await Promise.all([reload(), onDone()]);
      setTimeout(() => setState('idle'), 1800);
    } catch (e) { setState('error'); setErr((e as Error).message || 'That stake did not go through. Try again.'); setTimeout(() => setState('idle'), 1600); }
  }

  if (!me) return (
    <div>
      <div className="squircle mb-4 grid size-12 place-items-center bg-accent-soft text-accent [--r-lg:14px]"><Wallet className="size-6" aria-hidden /></div>
      <h2 className="text-[18px] font-semibold">Sign in to stake</h2>
      <p className="mb-5 mt-1 text-[14.5px] text-muted">You get $5 of practice money to start. No wallet needed, or sign in with Solflare.</p>
      <Link href={`/login?next=/now/${m.slug}`} className="press inline-flex h-12 w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-page">Sign in to stake</Link>
    </div>
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="eyebrow">Stake</p>
        <p className="font-mono text-[11px] text-muted">Balance <span className="num text-ink-2">{money(me.balance)} {T}</span></p>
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
          {CHIPS.map((q) => <button key={q} type="button" aria-pressed={n === q} onClick={() => setAmount(String(q))} className={clsx('press num h-9 rounded-full px-3.5 text-[13px] font-semibold shadow-[var(--shadow-soft)]', n === q ? 'bg-ink text-page' : 'bg-raised text-ink-2 hover:text-ink')}>${q}</button>)}
          <button onClick={() => setAmount(String(Math.floor(Math.min(bal, MAX_BET))))} className="press h-9 rounded-full bg-raised px-3.5 text-[13px] font-semibold text-ink-2 shadow-[var(--shadow-soft)] hover:text-ink">Max</button>
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between px-1">
        <span className="text-[14px] text-muted">To win</span>
        <span className={clsx('display text-[28px] font-semibold tracking-[-0.03em]', side === 'yes' ? 'text-yes' : 'text-no')}><RollingNumber value={payout} format={(x) => x.toFixed(2)} /> <span className="text-[15px]">{T}</span></span>
      </div>
      <p id="amt-hint" className="px-1 text-[12.5px] text-muted">{n > 0 && payout > 0 ? `About, if ${sideWord} is right and nobody else stakes. Winners share the pot.` : 'Winners share the pot in proportion to what they put in.'}</p>

      {bal < 1 ? (
        <Link href="/account" className="press mt-4 flex h-14 w-full items-center justify-center rounded-full bg-ink text-[16px] font-semibold text-page">Get practice USDC</Link>
      ) : <MorphButton state={state} tone={side} disabled={!!reason} onClick={run} className="mt-4 h-14 w-full rounded-full text-[16px]"
        labels={{ idle: reason || `Stake ${sideWord} · ${n} ${T}`, loading: me.signsWith === 'solflare' ? 'Waiting for Solflare…' : 'Placing…', done: '✓ You are in', error: 'Not placed' }} />}
      {err ? <p role="alert" className="mt-2 text-center text-[13.5px] font-medium text-no">{err}</p> : null}
      <p className="mt-3 text-center font-mono text-[11px] text-muted">No Ticket fees · stakes stay in until the result</p>
      <p className="mt-1 text-center font-mono text-[11px] text-muted">{closed ? 'Staking has closed. The rule decides after the end time.' : `Staking closes ${closeTxt}, before the result, so nobody can stake on a known answer.`}</p>
      <p className="mt-1 text-center font-mono text-[11px] text-muted">Not audited. Check the rule and source before you stake. <Link href="/disclaimer" className="underline">Risks</Link></p>
    </div>
  );
}
