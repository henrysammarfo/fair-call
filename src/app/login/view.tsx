'use client';
import { HeroCircuit } from '@/components/circuit/HeroCircuit';
import { MorphButton } from '@/components/motion';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { usePollar } from '@pollar/react';
import { motion } from 'motion/react';
import { ArrowLeft, Gift, ShieldCheck, Smartphone } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Button, ErrorBox } from '@/components/ui';
import { api } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';

export function LoginView() {
  const pollar = usePollar();
  const { me, reload } = useSession();
  const router = useRouter();
  const sp = useSearchParams();
  const next = (sp.get('next') || '/markets').startsWith('/') ? sp.get('next') || '/markets' : '/markets';
  const [err, setErr] = useState('');
  const [finishing, setFinishing] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const wanted = useRef(false);
  const done = useRef(false);

  useEffect(() => { if (me && !finishing) router.replace(next); }, [me, finishing, next, router]);

  useEffect(() => {
    if (done.current || !pollar.isAuthenticated || !pollar.verified) return;
    if (me) return;
    const st = pollar.getClient().getAuthState();
    if (st.step !== 'authenticated') return;
    done.current = true; setFinishing(true);
    const sol = pollar.wallets.find((w) => w.chain === 'SOLANA')?.address ?? null;
    api<{ funded: boolean }>('/api/auth/pollar', { method: 'POST', json: { accessToken: st.session.token.accessToken, solanaAddress: sol } })
      .then(async () => { await reload(); router.replace(next); })
      .catch((e) => { setErr((e as Error).message); setFinishing(false); done.current = false; });
  }, [pollar, pollar.isAuthenticated, pollar.verified, pollar.wallets, me, next, reload, router]);

  const start = () => { setErr(''); wanted.current = true; pollar.openLoginModal(); };
  const configBad = pollar.configStatus === 'error';

  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col px-5 py-6 sm:px-10">
        <MiniCircuit />
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Fair Call home"><Logo /></Link>
          <Link href="/markets" className="press inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-[15px] font-medium text-muted hover:text-ink"><ArrowLeft className="size-4" aria-hidden />Browse first</Link>
        </div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }} className="mx-auto my-auto w-full max-w-sm py-12">
          <h1 className="display text-[44px] font-semibold tracking-[-0.045em]">Make the call.</h1>
          <p className="mt-2 text-[17px] leading-relaxed text-muted">Sign in with Google or your email. No wallet, no seed words, no fees.</p>
          <div className="card mt-8 p-5 sm:p-6">
            {finishing ? (
              <div className="py-1" role="status" aria-live="polite"><p className="text-[16px] font-semibold">Setting up your account…</p><p className="mt-1 text-[13.5px] text-muted">Adding your 100 practice dollars.</p><div className="skeleton mt-3 h-2 w-full" aria-hidden /></div>
            ) : (
              <Button size="lg" full onClick={start} disabled={configBad || pollar.configStatus === 'loading'} busy={pollar.configStatus === 'loading'}>Continue with Google or email</Button>
            )}
            <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-[.08em] text-muted">Secure sign in by Pollar · no wallet needed</p>
          </div>
          {configBad ? (
            <div className="mt-4 flex items-center gap-3 rounded-[16px] bg-warn-soft p-4" role="alert">
              <p className="flex-1 text-[14.5px] font-medium text-warn">Sign in is not reachable right now.</p>
              <MorphButton state={retrying ? 'loading' : 'idle'} tone="ink" className="h-10 rounded-full px-4 text-[14px]" labels={{ idle: 'Try again', loading: 'Trying…', done: '✓' }}
                onClick={() => { setRetrying(true); try { pollar.retryConfig(); } finally { setTimeout(() => setRetrying(false), 2500); } }} />
            </div>
          ) : null}
          {err ? <div className="mt-4"><ErrorBox message={err} onRetry={start} /></div> : null}
          <ul className="mt-8 space-y-3 text-[15px] text-ink-2 max-lg:hidden">
            <li className="flex items-center gap-3"><Gift className="size-5 text-accent" aria-hidden />100 practice dollars when you join</li>
            <li className="flex items-center gap-3"><Smartphone className="size-5 text-accent" aria-hidden />Same account on your phone and laptop</li>
            <li className="flex items-center gap-3"><ShieldCheck className="size-5 text-accent" aria-hidden />Every verdict comes with proof</li>
          </ul>
        </motion.div>
        <p className="text-center text-[12px] text-muted">Play money on the Solana test network.</p>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-4 overflow-hidden rounded-[32px] bg-well">
          <div className="relative flex h-full flex-col justify-center gap-8 p-10">
            <p className="display max-w-md text-[40px] font-semibold tracking-[-0.04em]">Every verdict comes <span className="text-muted">with proof.</span></p>
            <HeroCircuit />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Phone: a small, still picture of how a verdict is made, in the top band. */
function MiniCircuit() {
  const node = 'rounded-[10px] bg-card px-2.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[.06em] shadow-[var(--shadow-soft)]';
  const wire = <span className="h-px min-w-3 flex-1 bg-[color-mix(in_oklab,var(--c-yes)_55%,transparent)]" aria-hidden />;
  return (
    <div className="-mx-5 -mt-6 mb-6 flex min-h-[30dvh] flex-col justify-end bg-well px-5 pb-6 pt-8 lg:hidden" aria-label="Pages, three referees, a verdict and a receipt on Solana">
      <div className="flex items-center gap-1.5">
        <span className={node}>Pages</span>{wire}
        <span className="flex flex-col gap-1">{['A', 'B', 'C'].map((l) => <span key={l} className={node}><span className="text-yes">✓</span> Ref {l}</span>)}</span>{wire}
        <span className={`${node} node-active text-yes [--glow:var(--c-yes)]`}>Yes 3/3</span>{wire}
        <span className={node}>Receipt</span>
      </div>
    </div>
  );
}
