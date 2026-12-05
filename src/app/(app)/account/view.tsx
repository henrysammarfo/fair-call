'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, money } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import { NeedSignIn } from '@/components/NeedSignIn';
import { MorphButton, type MorphState } from '@/components/motion';
import { Face } from '@/components/Face';
import { explorer } from '@/lib/client/types';
import { RiskNote, TxLink } from '@/components/ticket/parts';
import { ExternalLink, Wallet, LogOut, Gift } from '@/components/icons';
import { ThemeToggle } from '@/components/ThemeToggle';

export function AccountView() { return <NeedSignIn next="/account" why="Sign in with Google, email or Solflare. Your account works on any device."><Inner /></NeedSignIn>; }

function Inner() {
  const { me, reload } = useSession(); const router = useRouter();
  const [p, setP] = useState<MorphState>('idle'); const [pMsg, setPMsg] = useState(''); const [pSig, setPSig] = useState<string | null>(null);
  const [out, setOut] = useState<'' | 'one' | 'all'>('');
  if (!me) return null;
  const sol = me.signsWith === 'solflare';
  const addr = sol ? me.user.wallet! : me.user.seat;
  async function practice() {
    setP('loading'); setPMsg('');
    try { const r = await api<{ sig: string | null; source: string }>('/api/practice', { method: 'POST', json: {} }); setPSig(r.sig); setP('done'); setPMsg(r.source === 'ticket' ? 'Added $25 test USDC.' : 'The pm-AMM devnet faucet sent 1,000 test USDC.'); await reload(); }
    catch (e) { setP('error'); setPMsg(e instanceof Error ? e.message : 'Try again later.'); }
  }
  async function logout(everywhere: boolean) { setOut(everywhere ? 'all' : 'one'); await api('/api/auth/logout', { method: 'POST', json: { everywhere } }).catch(() => null); await reload(); router.replace('/'); }
  return (
    <div className="mx-auto max-w-[980px]">
      <h1 className="display mb-6 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[46px]">Account</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1.2fr]">
        <section className="min-w-0 rounded-[26px] bg-card p-5 hairline">
          <div className="flex items-center gap-3.5"><Face value={me.user.avatar} seed={me.user.id} size={56} /><div className="min-w-0"><p className="truncate text-[19px] font-semibold">{me.user.name ?? 'You'}</p><p className="truncate text-[14px] text-muted">{me.user.email ?? (sol ? 'Signed in with Solflare' : 'Signed in')}</p></div></div>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-[14px]">
            <dt className="text-muted">Signed in with</dt><dd>{sol ? 'Solflare wallet' : me.user.provider === 'google' ? 'Google' : 'Email (Pollar)'}</dd>
            <dt className="text-muted">Member since</dt><dd className="num">{new Date(me.user.since).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</dd>
            <dt className="text-muted">Signed-in devices</dt><dd className="num">{me.activeSessions}</dd>
          </dl>
          <div className="mt-5 flex items-center justify-between rounded-[16px] bg-well p-3"><span className="text-[14px]">Theme</span><ThemeToggle /></div>
        </section>
        <section className="stub stub-mid min-w-0 rounded-[26px] bg-card p-5 shadow-[var(--shadow-soft)]">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-muted">Test USDC on devnet</p>
          <p className="num mt-2 text-[44px] font-semibold leading-none">${money(me.balance)}</p>
          <p className="mt-2 text-[13.5px] text-muted">{sol ? 'In your Solflare wallet. You sign and pay the tiny devnet fee for each ticket.' : 'In your Ticket wallet. We sign for you and pay the fees, so you never see a seed phrase.'}</p>
          <div className="perf my-5" aria-hidden />
          <div className="flex min-w-0 items-center gap-2.5"><Wallet className="size-4 shrink-0 text-muted" /><a href={explorer('address', addr)} target="_blank" rel="noreferrer" className="min-w-0 truncate font-mono text-[12.5px] underline">{addr}</a><ExternalLink className="size-3.5 shrink-0 text-muted" /></div>
          {sol && me.walletSol !== null && me.walletSol < 5_000_000 ? <p className="mt-3 text-[13px] text-warn">Your wallet needs a little devnet SOL for fees. Get some at <a className="underline" href="https://faucet.solana.com" target="_blank" rel="noreferrer">faucet.solana.com</a>.</p> : null}
          <div className="mt-4">
            {!sol && me.practiceFunded ? <p className="text-[13.5px] text-muted">You got your $25 of practice money. It is test money with no cash value.</p> : (
              <MorphButton state={p} onClick={practice} tone="ink" className="h-12 w-full rounded-full" labels={{ idle: <><Gift className="size-4" />{sol ? 'Get 1,000 test USDC (pm-AMM faucet)' : 'Get $25 practice money'}</>, loading: 'Sending', done: 'Sent', error: 'Try again' }} />
            )}
            {pMsg ? <p className="mt-2 text-[13px] text-muted">{pMsg} {pSig ? <TxLink sig={pSig} label="tx" /> : null}</p> : null}
          </div>
        </section>
      </div>
      <section className="mt-4 grid gap-3 rounded-[26px] bg-card p-5 hairline sm:grid-cols-2">
        <button onClick={() => logout(false)} disabled={!!out} className="press flex h-12 items-center justify-center gap-2 rounded-full bg-well text-[15px] font-semibold"><LogOut className="size-4" />{out === 'one' ? 'Signing out' : 'Sign out'}</button>
        <button onClick={() => logout(true)} disabled={!!out} className="press flex h-12 items-center justify-center gap-2 rounded-full bg-no-soft text-[15px] font-semibold text-no">{out === 'all' ? 'Signing out everywhere' : 'Sign out on every device'}</button>
      </section>
      <p className="mt-4 text-[13.5px] text-muted">How the app is doing, from the database and chain: <Link href="/numbers" className="underline">Numbers</Link>.</p>
      <RiskNote className="mt-4" />
    </div>
  );
}
