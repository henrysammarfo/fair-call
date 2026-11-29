'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { LayoutGrid, PlusCircle, Ticket, ShieldCheck, UserRound } from '@/components/icons';
import type { ReactNode } from 'react';
import { Logo } from './Logo';
import { Ticker } from './Ticker';
import { ThemeToggle } from './ThemeToggle';
import { useSession } from '@/lib/client/session';
import { money } from '@/lib/client/api';
import { useState } from 'react';
import { SideDrawer, MenuButton } from './v10/SideDrawer';
import { Face, FaceStack } from '@/components/Face';
import { WinCelebration } from './WinCelebration';

export const TABS = [
  { href: '/markets', label: 'Markets', icon: LayoutGrid },
  { href: '/make', label: 'Make', icon: PlusCircle },
  { href: '/bets', label: 'My bets', icon: Ticket },
  { href: '/proof', label: 'Proof', icon: ShieldCheck },
  { href: '/me', label: 'Me', icon: UserRound },
] as const;

const isActive = (path: string, href: string) => path === href || path.startsWith(href + '/');

function Account() {
  const { me, loading } = useSession();
  if (loading && !me) return <span className="skeleton h-10 w-28 rounded-full" aria-hidden />;
  if (!me) return <Link href="/login" className="press inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-semibold text-page">Sign in</Link>;
  return (
    <Link href="/me" className="press inline-flex h-10 items-center gap-2.5 rounded-full bg-raised pl-3.5 pr-1.5 text-[14px] font-semibold hairline hover:bg-well">
      <span className="flex flex-col items-end leading-none"><span className="num">${money(me.balance)}</span><span className="mt-0.5 text-[10.5px] font-medium text-muted">USDC</span></span>
      <Face value={me.user.avatar} seed={me.user.id} size={28} />
    </Link>
  );
}

/* Each app page copies one reference (docs/design/LANDING-MAP.md); the shell takes that page's palette. */
export function refFor(path: string) {
  if (path.startsWith('/markets/')) return 'ref ref-dark r-beui';
  if (path.startsWith('/markets')) return 'ref ref-dark r-jiro';
  if (path.startsWith('/bets')) return 'ref ref-light r-60';
  if (path.startsWith('/proof')) return 'ref ref-light r-gh';
  if (path.startsWith('/make')) return 'ref ref-dark r-film';
  if (path.startsWith('/me')) return 'ref ref-dark r-anuar';
  return '';
}
export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname(); const [menu, setMenu] = useState(false);
  return (
    <div className={clsx('min-h-dvh bg-page', refFor(path))}>
      <SideDrawer open={menu} onClose={() => setMenu(false)} />
      <WinCelebration />
      <header className="glass sticky top-0 z-40 border-b border-line">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-6 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Fair Call home" className="shrink-0"><Logo /></Link>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {TABS.slice(0, 4).map(({ href, label }) => {
              const on = isActive(path, href);
              return (
                <Link key={href} href={href} aria-current={on ? 'page' : undefined} className={clsx('press relative h-10 rounded-full px-4 text-[14.5px] font-medium leading-10', on ? 'text-ink' : 'text-muted hover:text-ink')}>
                  {on ? <motion.span layoutId="topnav" className="absolute inset-0 rounded-full bg-raised hairline" transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }} /> : null}
                  <span className="relative">{label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2"><ThemeToggle className="hidden sm:grid" /><Account /><MenuButton onClick={() => setMenu(true)} open={menu} className="app-menu" /></div>
        </div>
      </header>
      <div className="hidden sm:block"><Ticker /></div>
      <main id="main" className="mx-auto w-full max-w-[1320px] px-4 pb-32 pt-5 sm:px-6 lg:px-8 lg:pb-16 lg:pt-8">{children}</main>

      <nav aria-label="Main" className="glass-solid safe-bottom fixed inset-x-0 bottom-0 z-50 h-[calc(max(env(safe-area-inset-bottom),10px)+59px)] border-t border-line lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5 px-2 pt-1.5">
          {TABS.map(({ href, label, icon: Icon }) => {
            const on = isActive(path, href);
            return (
              <li key={href}>
                <Link href={href} aria-current={on ? 'page' : undefined} className="press relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl">
                  {on ? <motion.span layoutId="tab" className="absolute inset-x-2 inset-y-0.5 rounded-2xl bg-accent-soft" transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }} /> : null}
                  <Icon className={clsx('relative size-[21px]', on ? 'text-accent' : 'text-faint')} strokeWidth={on ? 2.2 : 1.8} aria-hidden />
                  <span className={clsx('relative text-[11px] font-semibold leading-none', on ? 'text-accent-ink' : 'text-muted')}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 lg:mb-8">
      <div className="min-w-0">
        <h1 className="display text-[32px] font-semibold leading-[1.05] tracking-[-0.04em] sm:text-[44px]">{title}</h1>
        {sub ? <p className="mt-2 text-[15px] text-muted sm:text-[16px]">{sub}</p> : null}
      </div>
      {right}
    </div>
  );
}
