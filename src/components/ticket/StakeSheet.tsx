'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { Sheet } from '@/components/Sheet';
import { MorphButton, type MorphState } from '@/components/motion';
import { api, money } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import type { Ticket } from '@/lib/client/types';
import { waitForSolflare, connect, signAndSend, isPhone, openInSolflare } from '@/lib/client/wallet';
import { RiskNote, TxLink, clock } from './parts';
import { MarkStub } from '@/components/Logo';

const CHIPS = [1, 5, 10, 25];
/** Payout if this side wins, before anyone else stakes: pot × your stake ÷ that side's total (pm-AMM bet vault, claim_bet).
 *  It moves as other people stake; pm-AMM rounding can leave a few micro-units behind. */
export function estimatePayout(t: Ticket, side: 'yes' | 'no', micro: bigint) {
  const pot = BigInt(t.pot) + micro, sideTotal = BigInt(side === 'yes' ? t.yesTotal : t.noTotal) + micro;
  return sideTotal > 0n ? (pot * micro) / sideTotal : 0n;
}

export function StakeSheet({ t, side, onClose, onDone }: { t: Ticket; side: 'yes' | 'no' | null; onClose: () => void; onDone?: () => void }) {
  const { me, reload } = useSession();
  const [amt, setAmt] = useState(5);
  const [state, setState] = useState<MorphState>('idle');
  const [err, setErr] = useState('');
  const [sig, setSig] = useState<string | null>(null);
  useEffect(() => { if (side) { setState('idle'); setErr(''); setSig(null); } }, [side]);
  const micro = BigInt(Math.round(amt * 1e6));
  const pays = useMemo(() => (side ? estimatePayout(t, side, micro) : 0n), [t, side, micro]);
  const bal = me ? BigInt(me.balance) : 0n;
  const short = !!me && bal < micro;
  const words = side === 'yes' ? t.yesMeans : t.noMeans;

  async function go() {
    if (!side || !me) return;
    setErr(''); setState('loading');
    try {
      if (me.signsWith === 'solflare') {
        const w = await waitForSolflare();
        if (!w) { if (isPhone()) { openInSolflare(); return; } throw new Error('Open Solflare to sign this ticket.'); }
        const acc = await connect(w);
        if (acc.address !== me.user.wallet) throw new Error('Solflare is on a different account from the one you signed in with.');
        const { tx } = await api<{ tx: string }>(`/api/tickets/${t.slug}/stake-tx`, { method: 'POST', json: { side, amountMicro: Number(micro) } });
        const s = await signAndSend(w, acc, tx);
        for (let i = 0; i < 8; i++) {
          try { await api(`/api/tickets/${t.slug}/stake-confirm`, { method: 'POST', json: { sig: s } }); break; }
          catch (e) { if (i === 7) throw e; await new Promise((r) => setTimeout(r, 1500)); }
        }
        setSig(s);
      } else {
        const r = await api<{ sig: string }>(`/api/tickets/${t.slug}/stake`, { method: 'POST', json: { side, amountMicro: Number(micro) } });
        setSig(r.sig);
      }
      setState('done'); await reload(); onDone?.();
    } catch (e) { setState('error'); setErr(e instanceof Error ? e.message : 'That did not go through. Try again.'); }
  }

  return (
    <Sheet open={!!side} onClose={onClose} title={sig ? 'You are in' : side === 'yes' ? 'Ticket on Yes' : 'Ticket on No'}>
      {!side ? null : sig ? (
        <motion.div initial={{ opacity: 0, y: 18, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}>
          <div className="stub relative overflow-hidden rounded-[22px] bg-card p-5 hairline">
            <div className="flex items-center gap-3"><MarkStub className="size-10" /><div className="min-w-0"><p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Admit one · {side}</p><p className="truncate text-[16px] font-semibold">{t.title}</p></div></div>
            <div className="perf my-4" aria-hidden />
            <dl className="grid grid-cols-2 gap-3 text-[14px]">
              <div><dt className="text-muted">Staked</dt><dd className="num text-[20px] font-semibold">${money(micro)}</dd></div>
              <div><dt className="text-muted">If {side} wins, about</dt><dd className={clsx('num text-[20px] font-semibold', side === 'yes' ? 'text-yes' : 'text-no')}>${money(pays)}</dd></div>
            </dl>
          </div>
          <div className="mt-4 flex flex-wrap gap-2"><TxLink sig={sig} label="See it on Solana" /><Link href="/tickets" className="press inline-flex min-h-9 items-center rounded-full bg-ink px-4 text-[13px] font-semibold text-page">My tickets</Link></div>
        </motion.div>
      ) : (
        <div>
          <p className="text-[15px] font-semibold leading-snug">{t.title}</p>
          <p className="mt-1 text-[14px] text-muted">{side === 'yes' ? 'Yes' : 'No'} means: {words}</p>
          <div className="mt-5 grid grid-cols-4 gap-2" role="radiogroup" aria-label="How much">
            {CHIPS.map((c) => (
              <button key={c} role="radio" aria-checked={amt === c} onClick={() => setAmt(c)}
                className={clsx('press h-12 rounded-[14px] text-[16px] font-semibold num transition-colors', amt === c ? (side === 'yes' ? 'bg-yes text-black' : 'bg-no text-black') : 'bg-well text-ink hover:bg-raised')}>${c}</button>
            ))}
          </div>
          <div className="mt-4 flex items-end justify-between gap-4 rounded-[18px] bg-well p-4">
            <div><p className="text-[13px] text-muted">If {side === 'yes' ? 'Yes' : 'No'} wins you get about</p><p className={clsx('num mt-1 text-[28px] font-semibold leading-none', side === 'yes' ? 'text-yes' : 'text-no')}>${money(pays)}</p></div>
            <p className="max-w-[45%] text-right text-[12px] leading-snug text-muted">Changes as people stake. Closes {clock(t.closesAt)}.</p>
          </div>
          {me ? <p className="mt-3 text-[13px] text-muted">{me.signsWith === 'solflare' ? 'Solflare' : 'Your Ticket wallet'} has <span className="num text-ink">${money(me.balance)}</span> test USDC.{short ? <> Not enough. <Link href="/account" className="underline">Get practice money</Link>.</> : null}</p> : null}
          {err ? <p className="mt-3 rounded-[14px] bg-no-soft p-3 text-[13.5px] text-no" role="alert">{err}</p> : null}
          <div className="mt-4">
            {me ? (
              <MorphButton state={state} onClick={go} disabled={short || state === 'loading'} tone={side === 'yes' ? 'yes' : 'no'} className="h-14 w-full rounded-full text-[16px]"
                labels={{ idle: `Confirm $${amt} on ${side === 'yes' ? 'Yes' : 'No'}`, loading: me.signsWith === 'solflare' ? 'Waiting for Solflare' : 'Printing your ticket', done: 'You are in', error: 'Try again' }} />
            ) : (
              <Link href={`/login?next=${encodeURIComponent('/now/' + t.slug)}`} className="press flex h-14 w-full items-center justify-center rounded-full bg-ink text-[16px] font-semibold text-page">Sign in to stake</Link>
            )}
          </div>
          <RiskNote compact className="mt-4" />
        </div>
      )}
    </Sheet>
  );
}
