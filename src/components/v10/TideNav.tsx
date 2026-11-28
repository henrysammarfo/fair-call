'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Logo } from '@/components/Logo';
import { Menu, X, ArrowRight } from '@/components/icons';
import { useSession } from '@/lib/client/session';

export const NAV = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/markets', label: 'Markets' },
  { href: '/proof', label: 'Proof' },
  { href: '/about', label: 'About' },
];
/** Floating glass pill nav (Scrolltide). `tone` lets light pages keep the same pill in their own palette. */
export function TideNav({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const { me } = useSession(); const path = usePathname(); const [open, setOpen] = useState(false);
  const light = tone === 'light';
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-6 sm:pt-5">
      <div className="pointer-events-auto w-full max-w-[1180px]">
        <nav className={light ? 'flex h-[60px] items-center gap-2 rounded-full bg-white/80 pl-4 pr-2.5 shadow-[0_0_0_1px_rgb(0_0_0/.07),0_10px_30px_-12px_rgb(0_0_0/.25)] backdrop-blur-xl' : 'gp flex h-[60px] items-center gap-2 !rounded-full pl-4 pr-2.5'} aria-label="Site">
          <Link href="/" aria-label="Fair Call home" className={light ? 'text-[#0a0a0b]' : 'text-white'}><Logo word="h-[18px]" /></Link>
          <div className="mx-auto hidden items-center gap-1 md:flex">
            {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined} className={`rounded-full px-4 py-2 text-[14.5px] font-medium ${light ? (path === n.href ? 'text-black' : 'text-[#55555e] hover:text-black') : (path === n.href ? 'text-white' : 'text-[#c9c9d1] hover:text-white')}`}>{n.label}</Link>)}
          </div>
          <Link href={me ? '/markets' : '/login'} className={`t-pill ml-auto !h-11 !px-5 !text-[14.5px] md:ml-0 ${light ? 'bg-[#0a0a0b] text-white' : 't-pill-w'}`}>{me ? 'Open app' : 'Sign in'}</Link>
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="tide-menu" aria-label={open ? 'Close menu' : 'Open menu'} className={`grid size-11 place-items-center rounded-full md:hidden ${light ? 'text-black' : 'text-white'}`}>{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
        </nav>
        <AnimatePresence>
          {open ? (
            <motion.div id="tide-menu" initial={{ opacity: 0, y: -8, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: .98 }} transition={{ duration: .22, ease: [0.23, 1, 0.32, 1] }}
              className={`mt-2 p-2 md:hidden ${light ? 'rounded-[24px] bg-white shadow-[0_0_0_1px_rgb(0_0_0/.07),0_20px_40px_-20px_rgb(0_0_0/.3)]' : 'gp !rounded-[24px]'}`}>
              {NAV.map((n) => <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={`flex h-12 items-center justify-between rounded-2xl px-4 text-[17px] font-medium ${light ? 'text-black' : 'text-white'}`}>{n.label}<ArrowRight className="size-4 opacity-50" /></Link>)}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
