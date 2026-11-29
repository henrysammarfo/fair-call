'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X as Close, ArrowUpRight, Copy, Check } from '@/components/icons';
import clsx from 'clsx';
import { Logo } from '@/components/Logo';
import { LinkButton } from '@/components/ui';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useSession } from '@/lib/client/session';
import { SITE, GithubMark, XMark, SolanaMark } from './brands';

const NAV = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/markets', label: 'Markets' },
  { href: '/proof', label: 'Proof' },
  { href: '/about', label: 'About' },
];

export function SiteHeader() {
  const { me } = useSession();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="glass sticky top-0 z-40 border-b border-line">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-2 px-5 sm:px-8">
        <Link href="/" aria-label="Fair Call home" className="mr-4"><Logo /></Link>
        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Site">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined}
              className={clsx('press inline-flex h-10 items-center rounded-full px-3.5 text-[14.5px] font-medium hover:text-ink', path === n.href ? 'text-ink' : 'text-muted')}>{n.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <LinkButton href={me ? '/markets' : '/login'} size="sm">{me ? 'Open app' : 'Sign in'}</LinkButton>
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'}
            className="press grid size-11 place-items-center rounded-full text-ink-2 md:hidden">{open ? <Close className="size-5" /> : <Menu className="size-5" />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.nav id="site-menu" aria-label="Site" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden border-t border-line md:hidden">
            <div className="flex flex-col px-5 py-2">
              {NAV.map((n) => <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="flex h-12 items-center text-[17px] font-medium">{n.label}</Link>)}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function Col({ title, links }: { title: string; links: { href: string; label: string; ext?: boolean }[] }) {
  return (
    <div>
      <p className="eyebrow mb-4">{title}</p>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            {l.ext
              ? <a href={l.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[14.5px] text-ink-2 hover:text-ink">{l.label}<ArrowUpRight className="size-3.5 text-faint" aria-hidden /></a>
              : <Link href={l.href} className="text-[14.5px] text-ink-2 hover:text-ink">{l.label}</Link>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(SITE.program); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked */ } };
  return (
    <footer className="border-t border-line bg-well">
      <div className="mx-auto max-w-[1240px] px-5 pb-10 pt-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.3fr_2fr] [&>*]:min-w-0">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-[15px] leading-relaxed text-muted">Prediction markets where the rules lock first, three referees must quote the source, and every verdict is a receipt on Solana.</p>
            <div className="mt-6 flex gap-2">
              <a href={SITE.github} target="_blank" rel="noreferrer" aria-label="Fair Call on GitHub" className="press grid size-11 place-items-center rounded-full bg-card text-ink-2 shadow-[var(--shadow-soft)] hover:text-ink"><GithubMark className="size-[18px]" /></a>
              <a href={SITE.x} target="_blank" rel="noreferrer" aria-label="Fair Call's maker on X" className="press grid size-11 place-items-center rounded-full bg-card text-ink-2 shadow-[var(--shadow-soft)] hover:text-ink"><XMark className="size-4" /></a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <Col title="Product" links={[{ href: '/markets', label: 'Markets' }, { href: '/make', label: 'Make a market' }, { href: '/bets', label: 'My bets' }, { href: '/proof', label: 'Proof' }]} />
            <Col title="Learn" links={[{ href: '/how-it-works', label: 'How it works' }, { href: '/about', label: 'About' }, { href: '/#faq', label: 'Questions' }, { href: SITE.docs, label: 'Docs', ext: true }]} />
            <Col title="Build" links={[{ href: SITE.github, label: 'GitHub', ext: true }, { href: SITE.programUrl, label: 'Our Solana program', ext: true }, { href: SITE.x, label: 'X', ext: true }]} />
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 rounded-[20px] bg-card p-4 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center">
          <span className="flex items-center gap-2.5 text-[14px] font-semibold"><SolanaMark className="size-4" />Program on Solana devnet</span>
          <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="min-w-0 truncate font-mono text-[12.5px] text-muted hover:text-ink sm:ml-auto">{SITE.program}</a>
          <div className="flex gap-1.5">
            <button onClick={copy} className="press inline-flex h-9 items-center gap-1.5 rounded-full bg-raised px-3 text-[13px] font-medium">{copied ? <><Check className="size-3.5 text-yes" aria-hidden />Copied</> : <><Copy className="size-3.5" aria-hidden />Copy</>}</button>
            <a href={SITE.programUrl} target="_blank" rel="noreferrer" className="press inline-flex h-9 items-center gap-1 rounded-full bg-raised px-3 text-[13px] font-medium">Explorer<ArrowUpRight className="size-3.5" aria-hidden /></a>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 font-mono text-[11.5px] text-faint sm:flex-row sm:justify-between">
          <p>USDC (Circle devnet) test money only. Runs on Solana devnet, not real funds.</p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/terms" className="hover:text-ink">Terms</Link><Link href="/privacy" className="hover:text-ink">Privacy</Link><Link href="/disclaimer" className="hover:text-ink">USDC (Circle devnet)</Link></nav>
          <p>© 2026 Fair Call · Built in Accra</p>
        </div>
      </div>
    </footer>
  );
}
