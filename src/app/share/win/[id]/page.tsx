import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { shareCard } from '@/lib/server/wins';
import { amount, sideWord, SITE } from '@/lib/share';
import { Logo } from '@/components/Logo';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type P = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = await shareCard((await params).id).catch(() => null);
  if (!c) return { title: 'Fair Call' };
  const title = c.kind === 'refund' ? 'Stake back on Fair Call' : `Called it: ${sideWord(c.side)}. Won ${amount(c.payout)} ${c.token}`;
  const image = `${SITE}/api/og/win/${c.id}`;
  return {
    title, description: c.question,
    openGraph: { title, description: c.question, url: `${SITE}/share/win/${c.id}`, images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: 'summary_large_image', title, description: c.question, images: [image] },
  };
}

/** Public page behind a shared win. Shows the card and sends people to the market and the app. */
export default async function SharePage({ params }: P) {
  const c = await shareCard((await params).id).catch(() => null);
  if (!c) notFound();
  const refund = c.kind === 'refund';
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-3xl flex-col px-5 py-6 sm:px-8 sm:py-10">
      <header className="flex items-center justify-between">
        <Link href="/" aria-label="Fair Call home"><Logo /></Link>
        <Link href="/markets" className="press inline-flex h-10 items-center rounded-full bg-raised px-4 text-[14px] font-semibold hairline hover:bg-well">See markets</Link>
      </header>
      <section className="mt-10 flex-1 sm:mt-16">
        <p className="font-mono text-[11.5px] uppercase tracking-[.12em] text-muted">{refund ? 'Stake returned' : 'A call that came true'}</p>
        <h1 className="display mt-3 text-[30px] font-semibold leading-[1.08] tracking-[-0.035em] sm:text-[44px]">{c.question}</h1>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/og/win/${c.id}`} width={1200} height={630} alt={refund ? 'Share card: stake returned' : `Share card: called it ${sideWord(c.side)}, payout ${amount(c.payout)} ${c.token}`}
          className="mt-8 aspect-[1200/630] w-full rounded-[22px] shadow-[var(--sh-lift)]" />
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href={`/markets/${c.slug}`} className="press inline-flex h-12 items-center justify-center rounded-full bg-ink px-6 text-[15px] font-semibold text-page">See the proof</Link>
          <Link href="/make" className="press inline-flex h-12 items-center justify-center rounded-full bg-raised px-6 text-[15px] font-semibold hairline hover:bg-well">Make your own call</Link>
        </div>
        <p className="mt-6 text-[14px] text-muted">Fair Call runs on Solana devnet with test tokens. No real money changes hands.</p>
      </section>
    </main>
  );
}
