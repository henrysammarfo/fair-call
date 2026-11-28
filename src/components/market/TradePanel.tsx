'use client';
import { useState } from 'react';
import clsx from 'clsx';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Button } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { api, money, pct } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import type { Market, Position } from '@/lib/client/types';

const QUICK = [5, 25, 100];

export function TradePanel({ m, pos, onDone, initialSide = 'yes' }: { m: Market; pos: Position | undefined; onDone: () => void; initialSide?: 'yes' | 'no' }) {
  const { me, reload } = useSession();
  const toast = useToast();
  const [side, setSide] = useState<'yes' | 'no'>(initialSide);
  const [amount, setAmount] = useState('25');
  const [busy, setBusy] = useState<'' | 'buy' | 'sell'>('');
  const priceYes = m.price_yes_bps / 10000;
  const price = side === 'yes' ? priceYes : 1 - priceYes;
  const n = Number(amount) || 0;
  const payout = price > 0 ? n / Math.min(0.99, Math.max(0.01, price)) : 0;
  const bal = me ? Number(me.balance) / 1e6 : 0;
  const held = pos ? (side === 'yes' ? Number(pos.yes) : Number(pos.no)) : 0;

  async function run(action: 'buy' | 'sell') {
    setBusy(action);
    try {
      await api(`/api/markets/${m.slug}/trade`, { method: 'POST', json: { side, action, amount: n } });
      toast(action === 'buy' ? `You bet $${n} on ${side === 'yes' ? 'Yes' : 'No'}` : 'Sold. Your money is back in your balance.');
      await Promise.all([reload(), onDone()]);
    } catch (e) { toast((e as Error).message, 'bad'); } finally { setBusy(''); }
  }

  if (!me) return (
    <div className="text-center">
      <p className="mb-4 text-[15px] text-muted">Sign in to bet. You get 100 practice dollars to start.</p>
      <Link href={`/login?next=/markets/${m.slug}`} className="press inline-flex h-12 w-full items-center justify-center rounded-full bg-accent text-[16px] font-semibold text-white">Sign in to bet</Link>
    </div>
  );

  return (
    <div>
      <div role="radiogroup" aria-label="Your answer" className="mb-4 grid grid-cols-2 gap-2 rounded-[20px] bg-sky-50 p-1.5">
        {(['yes', 'no'] as const).map((s) => (
          <button key={s} role="radio" aria-checked={side === s} onClick={() => setSide(s)}
            className={clsx('press relative h-14 rounded-2xl text-[17px] font-semibold', side === s ? (s === 'yes' ? 'text-yes' : 'text-no') : 'text-muted')}>
            {side === s ? <motion.span layoutId="side" className={clsx('absolute inset-0 rounded-2xl shadow-[var(--shadow-soft)]', s === 'yes' ? 'bg-yes-soft' : 'bg-no-soft')} transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }} /> : null}
            <span className="relative">{s === 'yes' ? 'Yes' : 'No'} <span className="num ml-1 text-[15px] font-medium opacity-80">{s === 'yes' ? pct(m.price_yes_bps) : 100 - pct(m.price_yes_bps)}%</span></span>
          </button>
        ))}
      </div>
      <label htmlFor="amt" className="mb-2 block text-[14px] font-medium text-muted">Amount</label>
      <div className="flex h-16 items-center rounded-2xl border border-line bg-white px-4 focus-within:border-accent/50">
        <span className="text-[24px] font-semibold text-faint">$</span>
        <input id="amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, '').slice(0, 7))}
          className="num w-full bg-transparent pl-1 text-[28px] font-semibold tracking-[-0.02em] outline-none" aria-describedby="amt-help" />
      </div>
      <div className="mt-2.5 flex gap-2">
        {QUICK.map((q) => <button key={q} onClick={() => setAmount(String(q))} className="press num h-10 flex-1 rounded-full border border-line bg-white text-[14px] font-semibold text-ink-2 hover:bg-sky-50">${q}</button>)}
        <button onClick={() => setAmount(String(Math.floor(Math.min(bal, 1000))))} className="press h-10 flex-1 rounded-full border border-line bg-white text-[14px] font-semibold text-ink-2 hover:bg-sky-50">Max</button>
      </div>
      <dl id="amt-help" className="my-5 space-y-2 text-[15px]">
        <div className="flex justify-between"><dt className="text-muted">If {side === 'yes' ? 'Yes' : 'No'} is right, you get about</dt><dd className="num font-semibold text-ink">${payout.toFixed(2)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Your balance</dt><dd className="num font-medium">${money(me.balance)}</dd></div>
      </dl>
      <Button variant={side === 'yes' ? 'yes' : 'no'} size="lg" full busy={busy === 'buy'} disabled={!!busy || n < 1 || n > bal || n > 1000}
        onClick={() => run('buy')} className={side === 'yes' ? '!bg-yes !text-white hover:!bg-[#086647]' : '!bg-no !text-white hover:!bg-[#951c13]'}>
        {n > bal ? 'Not enough practice money' : `Bet $${n || 0} on ${side === 'yes' ? 'Yes' : 'No'}`}
      </Button>
      {held > 0 ? (
        <Button variant="ghost" full className="mt-2.5" busy={busy === 'sell'} disabled={!!busy} onClick={() => run('sell')}>
          Sell my {side === 'yes' ? 'Yes' : 'No'} ({money(held)} shares)
        </Button>
      ) : null}
      <p className="mt-4 text-center text-[13px] leading-relaxed text-muted">Practice dollars on the Solana test network. Fees are paid for you.</p>
    </div>
  );
}
