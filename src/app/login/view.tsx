'use client';
import { MorphButton } from '@/components/motion';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { usePollar } from '@pollar/react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { motion } from 'motion/react';
import { ArrowLeft, Gift, ShieldCheck, Smartphone, ArrowRight } from '@/components/icons';
import { Logo } from '@/components/Logo';
import { ErrorBox } from '@/components/ui';
import { api } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';
import { SideDrawer, MenuButton } from '@/components/v10/SideDrawer';
import { waitForSolflare, connect, signMessage, isPhone, openInSolflare, b58 } from '@/lib/client/wallet';

export function LoginView() {
  const pollar = usePollar();
  const { me, reload } = useSession();
  const router = useRouter();
  const sp = useSearchParams();
  const next = (sp.get('next') || '/now').startsWith('/') && !(sp.get('next') || '').startsWith('//') ? sp.get('next') || '/now' : '/now';
  const [err, setErr] = useState('');
  const [finishing, setFinishing] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [menu, setMenu] = useState(false);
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
  const [sf, setSf] = useState<'idle' | 'loading'>('idle');
  async function withSolflare() {
    setErr(''); setSf('loading');
    try {
      const w = await waitForSolflare();
      if (!w) { if (isPhone()) { openInSolflare(); return; } window.open('https://solflare.com/download', '_blank', 'noopener'); throw new Error('Install Solflare, then try again. On iPhone this opens Ticket inside the Solflare app.'); }
      const acc = await connect(w);
      const { nonce, message } = await api<{ nonce: string; message: string }>('/api/auth/wallet/nonce', { method: 'POST', json: { pubkey: acc.address } });
      const sig = await signMessage(w, acc, new TextEncoder().encode(message));
      await api('/api/auth/wallet', { method: 'POST', json: { pubkey: acc.address, nonce, signature: b58(sig) } });
      await reload(); router.replace(next);
    } catch (e) { setErr(e instanceof Error ? e.message : 'Solflare sign in did not finish.'); } finally { setSf('idle'); }
  }
  const configBad = pollar.configStatus === 'error';

  return (
    /* Arc (csaba_kissi / uiarc): white page, pill nav group, a huge rounded card with pastel corner mists, centred two-line title, dark + outline buttons, small social proof line. */
    <div className="ref ref-light r-arc min-h-dvh bg-white text-[#18181b]">
      <header className="flex h-16 items-center gap-3 border-b border-black/[.06] px-4 sm:px-6">
        <Link href="/" aria-label="Ticket home"><Logo /></Link>
        <nav className="mx-auto hidden h-10 items-center gap-1 rounded-[12px] bg-[#f4f4f5] px-1 text-[13.5px] text-[#52525b] md:flex" aria-label="Site">
          {[['/now', 'Now'], ['/how-it-works', 'How it works'], ['/numbers', 'Numbers'], ['/about', 'About']].map(([h, l]) => <Link key={h} href={h} className="rounded-[9px] px-3 py-1.5 hover:bg-white hover:text-black">{l}</Link>)}
        </nav>
        <ThemeToggle className="ml-auto md:ml-0" />
        <Link href="/now" className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#18181b] px-3.5 text-[13.5px] font-medium text-white md:ml-0">Browse first<ArrowLeft className="size-3.5 rotate-[135deg]" glow={false} aria-hidden /></Link>
        <MenuButton onClick={() => setMenu(true)} open={menu} className="md:hidden" />
      </header>
      <SideDrawer open={menu} onClose={() => setMenu(false)} />
      <main className="p-3 sm:p-4">
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="arc-card flex min-h-[calc(100dvh-96px)] flex-col items-center justify-center rounded-[24px] px-5 py-16 text-center ring-1 ring-black/[.05]">
          <h1 className="max-w-[760px] text-[clamp(40px,6.4vw,76px)] font-medium leading-[1.02] tracking-[-0.045em]">Pick a side.<br />Keep the ticket.</h1>
          <p className="mx-auto mt-6 max-w-[440px] text-[16.5px] leading-[1.55] text-[#52525b]">Sign in with Google or email and get $25 of test money, no wallet needed. Or sign in with Solflare and use your own wallet.</p>
          <div className="mt-8 w-full max-w-[380px]">
            {finishing ? (
              <div className="rounded-[14px] bg-white/80 p-4 text-left ring-1 ring-black/[.06] backdrop-blur" role="status" aria-live="polite"><p className="text-[15.5px] font-semibold">Setting up your account…</p><p className="mt-1 text-[13.5px] text-[#52525b]">Adding your $25 of test money on Solana devnet.</p><div className="skeleton mt-3 h-2 w-full" /></div>
            ) : (
              <div className="flex flex-col justify-center gap-2.5 sm:flex-row">
                <button onClick={start} disabled={configBad || pollar.configStatus === 'loading'} className="inline-flex h-12 items-center justify-center gap-2 rounded-[12px] bg-[#18181b] px-5 text-[15px] font-medium text-white shadow-[0_10px_24px_-12px_rgb(0_0_0/.6)] disabled:opacity-50">{pollar.configStatus === 'loading' ? 'Getting ready…' : 'Continue with Google or email'}<ArrowRightI /></button>
                <button onClick={withSolflare} disabled={sf === 'loading'} className="inline-flex h-12 items-center justify-center gap-2 rounded-[12px] bg-white px-5 text-[15px] font-medium text-[#18181b] ring-1 ring-black/15 disabled:opacity-60"><SolflareMark />{sf === 'loading' ? 'Check Solflare…' : 'Solflare'}</button>
              </div>
            )}
            <Link href="/how-it-works" className="mt-2.5 inline-flex h-11 items-center gap-2 rounded-[12px] bg-white/70 px-4 text-[14px] font-medium ring-1 ring-black/10 backdrop-blur">How it works<ArrowRightI /></Link>
          </div>
          {configBad ? (
            <div className="mt-5 flex w-full max-w-[420px] items-center gap-3 rounded-[14px] bg-[#fff7ed] p-3.5 text-left ring-1 ring-[#fdba74]/50" role="alert">
              <p className="flex-1 text-[14px] font-medium text-[#9a3412]">Sign in is not reachable right now.</p>
              <MorphButton state={retrying ? 'loading' : 'idle'} tone="ink" className="h-9 rounded-[10px] px-3.5 text-[13.5px]" labels={{ idle: 'Try again', loading: 'Trying…', done: '✓' }}
                onClick={() => { setRetrying(true); try { pollar.retryConfig(); } finally { setTimeout(() => setRetrying(false), 2500); } }} />
            </div>
          ) : null}
          {err ? <div className="mt-4 w-full max-w-[420px] text-left"><ErrorBox message={err} onRetry={start} /></div> : null}
          <p className="mt-6 flex items-center gap-2 text-[13px] text-[#5c5c64]"><ShieldCheck className="size-4" />Sign in by Pollar or Solflare · test money on Solana devnet</p>
          <p className="mt-2 text-[12.5px] leading-[1.6] text-[#5c5c64]">By signing in you agree to the <Link href="/terms" className="underline underline-offset-2">Terms</Link> and <Link href="/privacy" className="underline underline-offset-2">Privacy</Link> notice. <Link href="/disclaimer" className="underline underline-offset-2">Devnet test money only</Link>, no cash value. Not audited.</p>
          <ul className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13.5px] text-[#52525b]">
            <li className="flex items-center gap-2"><Gift className="size-4" />$25 practice money</li>
            <li className="flex items-center gap-2"><Smartphone className="size-4" />Same account on every device</li>
            <li className="flex items-center gap-2"><ShieldCheck className="size-4" />Rules locked before anyone stakes</li>
          </ul>
        </motion.section>
      </main>
    </div>
  );
}

/** Solflare's sun mark, drawn simply in their brand yellow (used only to name the wallet). */
const SolflareMark = () => (<svg viewBox="0 0 24 24" className="size-5" aria-hidden><circle cx="12" cy="12" r="11" fill="#FFEF46" /><path d="M7 14.5c3-1 4.4-3 5-6.5.6 3.5 2 5.5 5 6.5-3 .6-4.4 1.7-5 3.5-.6-1.8-2-2.9-5-3.5Z" fill="#02050A" /></svg>);

const ArrowRightI = () => <ArrowRight className="size-4" glow={false} aria-hidden />;
