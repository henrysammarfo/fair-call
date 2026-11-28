'use client';
import { useState } from 'react';
import clsx from 'clsx';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowDown, Wallet, Zap } from 'lucide-react';
import { Button } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { api, money, pct } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import type { Market, Position } from '@/lib/client/types';

const QUICK = [5, 25, 100];

/** The bet ticket. Built like a swap box: what you put in on top, what you could get back below. */
export function TradePanel({ m, pos, onDone, initialSide = 'yes' }: { m: Market; pos: Position | undefined; onDone: () => void; initialSide?: 'yes' | 'no' }) {
  const { me, reload } = useSession();
  const toast = useToast();
  const [side, setSide] = useState<'yes' | 'no'>(initialSide);
  const [mode, setMode] = useState<'buy' | 'sell'>('buy');
  const [amount, setAmount] = useState('25');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const yesPct = pct(m.price_yes_bps);
  const price = Math.min(0.99, Math.max(0.01, side === 'yes' ? m.price_yes_bps / 10000 : 1 - m.price_yes_bps / 10000));
  const n = Number(amount) || 0;
  const payout = n / price;
  const bal = me ? Number(me.balance) / 1e6 : 0;
  const held = pos ? Number(side === 'yes' ? pos.yes : pos.no) : 0;
  const canSell = pos ? Number(pos.yes) > 0 || Number(pos.no) > 0 : false;

  async function run() {
    setBusy(true);
    try {
      await api(`/api/markets/${m.slug}/trade`, { method: 'POST', json: { side, action: mode, amount: n } });
      const msg = mode === 'buy' ? `You bet $${n} on ${side === 'yes' ? 'Yes' : 'No'}` : 'Sold. The money is back in your balance.';
      setDone(msg); toast(msg);
      setTimeout(() => setDone(null), 2200);
      await Promise.all([reload(), onDone()]);
    } catch (e) { toast((e as Error).message, 'bad'); } finally { setBusy(false); }
  }

  if (!me) return (
    <div className="text-center">
      <div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent"><Wallet className="size-6" aria-hidden /></div>
      <h2 className="text-[18px] font-semibold">Sign in to bet</h2>
      <p className="mb-5 mt-1 text-[14.5px] text-muted">You get 100 practice dollars to start. No wallet needed.</p>
      <Link href={`/login?next=/markets/${m.slug}`} className="press inline-flex h-12 w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-page">Sign in</Link>
    </div>
  );

  return (
    <div className="relative">
      <div className="mb-4 flex items-center justify-between">
        <div role="tablist" aria-label="Buy or sell" className="flex gap-1">
          {(['buy', 'sell'] as const).map((k) => (
            <button key={k} role="tab" aria-selected={mode === k} disabled={k === 'sell' && !canSell} onClick={() => setMode(k)}
              className={clsx('press h-9 rounded-full px-4 text-[14px] font-semibold disabled:opacity-30', mode === k ? 'bg-raised text-ink hairline' : 'text-muted hover:text-ink')}>{k === 'buy' ? 'Buy' : 'Sell'}</button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-muted"><Zap className="size-3.5 text-yes" aria-hidden />No fees</span>
      </div>

      <div role="radiogroup" aria-label="Your answer" className="mb-3 grid grid-cols-2 gap-2">
        {(['yes', 'no'] as const).map((s) => {
          const on = side === s;
          return (
            <button key={s} role="radio" aria-checked={on} onClick={() => setSide(s)}
              className={clsx('press relative h-[52px] overflow-hidden rounded-2xl text-[16px] font-semibold transition-colors',
                on ? (s === 'yes' ? 'bg-yes text-on-accent' : 'bg-no text-on-accent') : (s === 'yes' ? 'bg-yes-soft text-yes' : 'bg-no-soft text-no'))}>
              {s === 'yes' ? 'Yes' : 'No'} <span className="num ml-1 opacity-80">{s === 'yes' ? yesPct : 100 - yesPct}%</span>
            </button>
          );
        })}
      </div>

      {mode === 'buy' ? (
        <>
          <div className="rounded-2xl bg-well p-4 hairline focus-within:shadow-[inset_0_0_0_1px_var(--c-accent)]">
            <div className="flex items-center justify-between text-[13px] text-muted">
              <label htmlFor="amt">You put in</label>
              <button onClick={() => setAmount(String(Math.floor(Math.min(bal, 1000))))} className="num hover:text-ink">Balance ${money(me.balance)} · <span className="font-semibold text-accent">Max</span></button>
            </div>
            <div className="mt-1 flex items-center">
              <span className="num text-[30px] font-semibold text-faint">$</span>
              <input id="amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, '').slice(0, 7))}
                className="num display w-full min-w-0 bg-transparent pl-1 text-[34px] font-semibold outline-none" />
            </div>
            <div className="mt-2 flex gap-1.5">
              {QUICK.map((q) => <button key={q} onClick={() => setAmount(String(q))} className={clsx('press num h-8 rounded-full px-3 text-[13px] font-semibold hairline', Number(amount) === q ? 'bg-accent-soft text-accent-ink' : 'bg-raised text-ink-2 hover:text-ink')}>${q}</button>)}
            </div>
          </div>
          <div className="relative z-10 -my-3 flex justify-center" aria-hidden><span className="grid size-8 place-items-center rounded-xl bg-raised text-muted shadow-[var(--shadow-soft)] hairline"><ArrowDown className="size-4" /></span></div>
          <div className="rounded-2xl bg-well/60 p-4 hairline">
            <p className="text-[13px] text-muted">If {side === 'yes' ? 'Yes' : 'No'} is right, you get about</p>
            <p className={clsx('num display mt-1 text-[30px] font-semibold', side === 'yes' ? 'text-yes' : 'text-no')}>${payout.toFixed(2)}</p>
            <p className="num text-[12.5px] text-muted">{payout > 0 ? `${(payout - n >= 0 ? '+' : '')}${(payout - n).toFixed(2)} profit · ${Math.round(price * 100)}% average price` : 'Enter an amount'}</p>
          </div>
        </>
      ) : (
        <div className="rounded-2xl bg-well p-4 hairline">
          <p className="text-[13px] text-muted">You hold</p>
          <p className="num display mt-1 text-[28px] font-semibold">{money(held)} <span className="text-[15px] text-muted">{side === 'yes' ? 'Yes' : 'No'} shares</span></p>
          <p className="mt-1 text-[13px] text-muted">Selling returns them to the market at the current price.</p>
        </div>
      )}

      <Button size="lg" full busy={busy} className="mt-4" variant={side === 'yes' ? 'yes' : 'no'}
        disabled={busy || (mode === 'buy' ? n < 1 || n > bal || n > 1000 : held <= 0)} onClick={run}>
        {mode === 'sell' ? `Sell my ${side === 'yes' ? 'Yes' : 'No'}` : n > bal ? 'Not enough practice money' : `Bet $${n || 0} on ${side === 'yes' ? 'Yes' : 'No'}`}
      </Button>
      <p className="mt-3 text-center text-[12px] text-muted">Practice dollars on the Solana test network. Settles on chain.</p>

      <AnimatePresence>
        {done ? (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            className="absolute inset-0 grid place-items-center rounded-2xl bg-card/95 text-center backdrop-blur-sm" role="status">
            <div>
              <motion.div initial={{ scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', bounce: 0.5, duration: 0.6 }}
                className={clsx('mx-auto mb-3 grid size-16 place-items-center rounded-full text-[28px]', side === 'yes' ? 'bg-yes text-on-accent' : 'bg-no text-on-accent')}>✓</motion.div>
              <p className="text-[17px] font-semibold">{done}</p>
              <p className="mt-1 text-[13px] text-muted">Recorded on Solana</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
