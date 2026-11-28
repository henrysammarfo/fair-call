'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { usePollar } from '@pollar/react';
import { motion } from 'motion/react';
import { ArrowLeft, Gift, ShieldCheck, Smartphone, Loader2 } from 'lucide-react';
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
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Fair Call home"><Logo /></Link>
          <Link href="/markets" className="press inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-[15px] font-medium text-muted hover:text-ink"><ArrowLeft className="size-4" aria-hidden />Browse first</Link>
        </div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }} className="mx-auto my-auto w-full max-w-sm py-12">
          <h1 className="text-[34px] font-semibold leading-tight tracking-[-0.03em]">Make the call.</h1>
          <p className="mt-2 text-[17px] leading-relaxed text-muted">Sign in with Google or your email. No wallet, no seed words, no fees.</p>
          <div className="card mt-8 p-5 sm:p-6">
            {finishing ? (
              <div className="flex items-center gap-3 py-2 text-[16px] font-medium" role="status"><Loader2 className="size-5 animate-spin text-accent" aria-hidden />Setting up your account</div>
            ) : (
              <Button size="lg" full onClick={start} disabled={configBad || pollar.configStatus === 'loading'} busy={pollar.configStatus === 'loading'}>Continue with Google or email</Button>
            )}
            <p className="mt-4 flex items-center justify-center gap-1.5 text-[13px] text-muted">Secure sign in by <span className="font-semibold text-[#5b3fd6]">Pollar</span></p>
          </div>
          {configBad ? <div className="mt-4"><ErrorBox message="Sign in is not reachable right now. Try again in a minute." onRetry={pollar.retryConfig} /></div> : null}
          {err ? <div className="mt-4"><ErrorBox message={err} onRetry={start} /></div> : null}
          <ul className="mt-8 space-y-3 text-[15px] text-ink-2">
            <li className="flex items-center gap-3"><Gift className="size-5 text-accent" aria-hidden />100 practice dollars when you join</li>
            <li className="flex items-center gap-3"><Smartphone className="size-5 text-accent" aria-hidden />Same account on your phone and laptop</li>
            <li className="flex items-center gap-3"><ShieldCheck className="size-5 text-accent" aria-hidden />Every verdict comes with proof</li>
          </ul>
        </motion.div>
        <p className="text-center text-[12px] text-muted">Play money on the Solana test network.</p>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-4 overflow-hidden rounded-[32px] bg-gradient-to-br from-[#dfe9ff] via-[#eef3ff] to-white">
          <div className="absolute -left-20 top-24 h-72 w-96 rounded-full bg-white blur-3xl" aria-hidden />
          <div className="absolute bottom-10 right-0 h-64 w-80 rounded-full bg-[#cfe0ff] blur-3xl" aria-hidden />
          <div className="relative flex h-full items-center justify-center p-12">
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15, duration: 0.6, ease: [0.23, 1, 0.32, 1] }} className="card w-full max-w-sm p-6 shadow-[var(--shadow-lift)]">
              <p className="text-[13px] font-semibold text-muted">Weather</p>
              <p className="mt-1 text-[19px] font-semibold leading-snug">Will it rain in Accra tomorrow?</p>
              <div className="mt-5 flex items-center gap-3"><span className="num text-[32px] font-semibold text-yes">64%</span><span className="text-[14px] text-muted">chance of Yes</span></div>
              <div className="mt-2 h-2 rounded-full bg-[#edf1f7]"><div className="h-2 w-[64%] rounded-full bg-gradient-to-r from-[#34c38f] to-[#0f9d6b]" /></div>
              <div className="mt-5 rounded-2xl bg-yes-soft p-3.5 text-[14px] text-yes"><b>Rules locked on Solana.</b> Three referees will check the weather service page.</div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
