'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import clsx from 'clsx';
import { Logo } from '@/components/Logo';
import { useSession } from '@/lib/client/session';
import { SideDrawer, MenuButton } from './SideDrawer';
import { ThemeToggle } from '@/components/ThemeToggle';

export const NAV = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/markets', label: 'Markets' },
  { href: '/proof', label: 'Proof' },
  { href: '/about', label: 'About' },
];
/** Floating glass pill nav (Scrolltide). Phones get the glass side drawer instead of a dropdown. */
export function TideNav() {
  const { me } = useSession(); const path = usePathname(); const [open, setOpen] = useState(false);
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-6 sm:pt-5">
      <nav className="nav-pill pointer-events-auto flex h-[60px] w-full max-w-[1180px] items-center gap-2 rounded-full pl-4 pr-2" aria-label="Site">
        <Link href="/" aria-label="Fair Call home"><Logo className="nav-ink" word="h-[18px]" /></Link>
        <div className="mx-auto hidden items-center gap-1 md:flex">
          {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined} className={clsx('rounded-full px-4 py-2 text-[14.5px] font-medium', path === n.href ? 'nav-ink' : 'nav-mute')}>{n.label}</Link>)}
        </div>
        <ThemeToggle className="nav-mute ml-auto hover:bg-white/10 md:ml-0" />
        <Link href={me ? '/markets' : '/login'} className="nav-cta inline-flex h-11 items-center rounded-full px-5 text-[14.5px] font-semibold md:ml-0">{me ? 'Open app' : 'Sign in'}</Link>
        <MenuButton onClick={() => setOpen(true)} open={open} className="md:hidden" />
      </nav>
      <SideDrawer open={open} onClose={() => setOpen(false)} />
    </header>
  );
}
