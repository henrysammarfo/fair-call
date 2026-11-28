'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { LayoutGrid, PlusCircle, Ticket, ShieldCheck, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from './Logo';
import { useSession } from '@/lib/client/session';
import { money } from '@/lib/client/api';

export const TABS = [
  { href: '/markets', label: 'Markets', icon: LayoutGrid },
  { href: '/make', label: 'Make', icon: PlusCircle },
  { href: '/bets', label: 'My bets', icon: Ticket },
  { href: '/proof', label: 'Proof', icon: ShieldCheck },
  { href: '/me', label: 'Me', icon: UserRound },
] as const;

const isActive = (path: string, href: string) => path === href || path.startsWith(href + '/');

function BalanceChip() {
  const { me, loading } = useSession();
  if (loading && !me) return <span className="skeleton h-9 w-24 rounded-full" aria-hidden />;
  if (!me) return <Link href="/login" className="press inline-flex h-10 items-center rounded-full bg-ink px-4 text-[15px] font-semibold text-white">Sign in</Link>;
  return (
    <Link href="/me" className="press inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white/80 pl-2 pr-3.5 text-[15px] font-semibold">
      <span className="grid size-6 place-items-center rounded-full bg-yes-soft text-[12px] text-yes" aria-hidden>$</span>
      <span className="num">{money(me.balance)}</span>
      <span className="sr-only">practice dollars</span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1280px]">
      {/* Desktop and tablet side rail */}
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col px-5 py-6 lg:flex">
        <Link href="/" className="mb-8 px-2" aria-label="Fair Call home"><Logo /></Link>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {TABS.map(({ href, label, icon: Icon }) => {
            const on = isActive(path, href);
            return (
              <Link key={href} href={href} aria-current={on ? 'page' : undefined}
                className={clsx('press relative flex h-12 items-center gap-3 rounded-2xl px-3.5 text-[16px] font-medium', on ? 'text-ink' : 'text-muted hover:bg-white/60 hover:text-ink')}>
                {on ? <motion.span layoutId="rail" className="absolute inset-0 rounded-2xl bg-white shadow-[var(--shadow-soft)]" transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }} /> : null}
                <Icon className={clsx('relative size-[22px]', on && 'text-accent')} strokeWidth={on ? 2.2 : 1.8} aria-hidden />
                <span className="relative">{label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-2xl bg-white/60 p-4 text-[13px] leading-relaxed text-muted">
          Play money on the Solana test network. Nothing here is real money.
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass sticky top-0 z-40 border-b border-line/70 lg:border-none lg:bg-transparent lg:backdrop-blur-none">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:h-20 lg:px-8">
            <Link href="/" className="lg:hidden" aria-label="Fair Call home"><Logo /></Link>
            <span className="hidden lg:block" />
            <BalanceChip />
          </div>
        </header>
        <main id="main" className="flex-1 px-4 pb-32 pt-4 sm:px-6 lg:px-8 lg:pb-16 lg:pt-2">{children}</main>
      </div>

      {/* Phone tab bar */}
      <nav aria-label="Main" className="glass safe-bottom fixed inset-x-0 bottom-0 z-50 h-[calc(max(env(safe-area-inset-bottom),10px)+59px)] border-t border-line/70 lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5 px-2 pt-1.5">
          {TABS.map(({ href, label, icon: Icon }) => {
            const on = isActive(path, href);
            return (
              <li key={href}>
                <Link href={href} aria-current={on ? 'page' : undefined} className="press relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl">
                  {on ? <motion.span layoutId="tab" className="absolute inset-x-2 inset-y-0.5 rounded-2xl bg-accent-soft" transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }} /> : null}
                  <Icon className={clsx('relative size-[22px]', on ? 'text-accent' : 'text-faint')} strokeWidth={on ? 2.2 : 1.8} aria-hidden />
                  <span className={clsx('relative text-[11.5px] font-semibold leading-none', on ? 'text-accent-ink' : 'text-muted')}>{label}</span>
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
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 lg:mb-7">
      <div className="min-w-0">
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] sm:text-[34px]">{title}</h1>
        {sub ? <p className="mt-1 text-[15px] text-muted sm:text-[16px]">{sub}</p> : null}
      </div>
      {right}
    </div>
  );
}
