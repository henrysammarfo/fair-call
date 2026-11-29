'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import * as I from '@/components/icons';
import { IconTile } from '@/components/icons';
import { Logo } from '@/components/Logo';
import { useSession } from '@/lib/client/session';
import { money } from '@/lib/client/api';
import { SITE, SolanaMark } from '@/components/site/brands';

const APP = [
  { href: '/markets', label: 'Markets', sub: 'Open questions, live prices', I: I.LayoutGrid },
  { href: '/make', label: 'Make a market', sub: 'Say a question, get fair rules', I: I.PlusCircle },
  { href: '/bets', label: 'My bets', sub: 'What you called, what it pays', I: I.Ticket },
  { href: '/proof', label: 'Proof', sub: 'Every verdict and its receipt', I: I.ShieldCheck },
  { href: '/me', label: 'Me', sub: 'Balance and Pollar wallet', I: I.UserRound },
];
const SITE_LINKS = [
  { href: '/', label: 'Home', I: I.Sparkles },
  { href: '/how-it-works', label: 'How it works', I: I.Scale },
  { href: '/about', label: 'About', I: I.Globe },
];

export function useTheme() {
  const [t, setT] = useState<'dark' | 'light'>('dark');
  useEffect(() => { setT(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'); }, []);
  const set = (n: 'dark' | 'light') => { document.documentElement.dataset.theme = n; document.cookie = `fc_theme=${n}; path=/; max-age=31536000; samesite=lax`; setT(n); };
  return [t, set] as const;
}

/** The menu: a glass panel that slides in from the right. Esc, the scrim, or any link closes it. */
export function SideDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const path = usePathname(); const { me } = useSession(); const [theme, setTheme] = useTheme();
  const close = useRef<HTMLButtonElement>(null); const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k); setTimeout(() => close.current?.focus(), 50);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', k); };
  }, [open, onClose]);
  useEffect(() => { onClose(); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!mounted) return null;
  const on = (h: string) => (h === '/' ? path === '/' : path === h || path.startsWith(h + '/'));
  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Menu">
          <motion.button aria-label="Close menu" onClick={onClose} className="drawer-scrim absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25 }} />
          <motion.aside className="drawer absolute inset-y-2 right-2 flex w-[min(372px,calc(100vw-44px))] flex-col overflow-hidden rounded-[28px]"
            initial={{ x: '108%' }} animate={{ x: 0 }} exit={{ x: '108%' }} transition={{ type: 'spring', bounce: 0.12, visualDuration: 0.42 }}>
            <div className="flex items-center justify-between px-5 pb-2 pt-5">
              <Link href="/" aria-label="Fair Call home" className="dr-ink"><Logo className="dr-ink" word="h-[18px]" /></Link>
              <button ref={close} onClick={onClose} className="dr-btn grid size-11 place-items-center rounded-full" aria-label="Close menu"><I.X className="size-5" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
              {me ? (
                <Link href="/me" className="dr-card mx-2 mt-3 flex items-center gap-3 rounded-[20px] p-3.5">
                  <span className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-[#4ade80] to-[#16a34a] text-[16px] font-bold text-black">{(me.user.name || me.user.email || 'Y')[0]!.toUpperCase()}</span>
                  <span className="min-w-0 flex-1"><span className="dr-ink block truncate text-[15px] font-semibold">{me.user.name || 'You'}</span><span className="dr-mute block text-[12.5px]">USDC balance (devnet test)</span></span>
                  <span className="num dr-ink text-[20px] font-semibold tracking-[-0.02em]">${money(me.balance)}</span>
                </Link>
              ) : null}
              <p className="dr-mute px-3 pb-2 pt-5 font-mono text-[10.5px] uppercase tracking-[.14em]">App</p>
              <ul>
                {APP.map(({ href, label, sub, I: Ic }, i) => (
                  <motion.li key={href} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .06 + i * .035, duration: .35, ease: [0.23, 1, 0.32, 1] }}>
                    <Link href={href} aria-current={on(href) ? 'page' : undefined} className={clsx('dr-row flex items-center gap-3.5 rounded-[18px] px-2.5 py-2.5', on(href) && 'dr-row-on')}>
                      <IconTile tone={on(href) ? 'lit' : 'glass'} className="!size-11 !rounded-[14px]"><Ic /></IconTile>
                      <span className="min-w-0 flex-1"><span className="dr-ink block text-[16px] font-semibold leading-tight">{label}</span><span className="dr-mute block truncate text-[12.5px]">{sub}</span></span>
                      <I.ChevronRight className="dr-mute size-4" />
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <p className="dr-mute px-3 pb-2 pt-5 font-mono text-[10.5px] uppercase tracking-[.14em]">Learn</p>
              <ul className="grid grid-cols-3 gap-2 px-1">
                {SITE_LINKS.map(({ href, label, I: Ic }) => (
                  <li key={href}><Link href={href} aria-current={on(href) ? 'page' : undefined} className={clsx('dr-card flex flex-col items-center gap-2 rounded-[18px] px-1 py-3 text-center', on(href) && 'dr-row-on')}><Ic className="dr-ink size-5" /><span className="dr-ink text-[12.5px] font-medium">{label}</span></Link></li>
                ))}
              </ul>
              <p className="dr-mute px-3 pb-2 pt-5 font-mono text-[10.5px] uppercase tracking-[.14em]">Look</p>
              <div className="dr-card mx-1 grid grid-cols-2 gap-1 rounded-full p-1" role="radiogroup" aria-label="Look">
                {(['dark', 'light'] as const).map((t) => (
                  <button key={t} role="radio" aria-checked={theme === t} onClick={() => setTheme(t)} className={clsx('relative flex h-10 items-center justify-center gap-2 rounded-full text-[14px] font-medium', theme === t ? 'dr-ink' : 'dr-mute')}>
                    {theme === t ? <motion.span layoutId="dr-look" className="dr-seg absolute inset-0 rounded-full" transition={{ type: 'spring', bounce: .15, duration: .4 }} /> : null}
                    <span className="relative flex items-center gap-2">{t === 'dark' ? <I.Moon className="size-4" /> : <I.Sun className="size-4" />}{t === 'dark' ? 'Dark' : 'Light'}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="dr-foot space-y-3 p-4">
              <Link href={me ? '/markets' : '/login'} className="dr-cta flex h-[52px] items-center justify-between rounded-full pl-5 pr-1.5 text-[15.5px] font-semibold">{me ? 'Open the app' : 'Start with 100 test USDC'}<span className="grid size-10 place-items-center rounded-full bg-black text-white"><I.ArrowRight className="size-4" glow={false} /></span></Link>
              <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="dr-mute flex items-center justify-center gap-2 text-[12px]"><SolanaMark className="size-3.5" />Program on Solana devnet<I.ArrowUpRight className="size-3.5" glow={false} /></a>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>, document.body);
}

/** The round glass button that opens the drawer. */
export function MenuButton({ onClick, className, open }: { onClick: () => void; className?: string; open?: boolean }) {
  return (
    <button onClick={onClick} aria-label="Open menu" aria-expanded={open} className={clsx('dr-open grid size-11 place-items-center rounded-full', className)}>
      <span className="flex flex-col items-end gap-[5px]" aria-hidden><i className="h-[2px] w-[18px] rounded-full bg-current" /><i className="h-[2px] w-[11px] rounded-full bg-[var(--lit)] shadow-[0_0_6px_var(--lit)]" /></span>
    </button>
  );
}
