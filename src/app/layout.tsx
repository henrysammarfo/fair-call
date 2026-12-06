import { LogoDefs } from '@/components/Logo';
import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { Geist, Geist_Mono, Bricolage_Grotesque, Archivo } from 'next/font/google';
import './globals.css';
import '@/styles/ref.css';
import '@/styles/light-auto.css';
import '@/styles/light.css';
import '@/styles/dark-auto.css';
import '@/styles/dark.css';
import { Providers } from '@/components/Providers';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });
const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo', display: 'swap', axes: ['wdth'] });
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap', axes: ['opsz', 'wdth'] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3410')),
  title: { default: 'Ticket: pick a side on what happens next', template: '%s · Ticket' },
  description: 'Yes or no tickets on real numbers: SOL price, Fed and CPI prints, central bank exchange rates, combos. Every rule is locked on Solana before anyone stakes. Practice money on Solana devnet, not audited.',
  openGraph: { title: 'Ticket', description: 'Pick a side on what happens next. Rules locked on Solana first.', type: 'website' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#050507' }, { media: '(prefers-color-scheme: light)', color: '#050507' }] };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Theme lives in a plain cookie (no local storage). Dark is the default.
  const theme = (await cookies()).get('ticket_theme')?.value === 'light' ? 'light' : 'dark';
  return (
    <html lang="en" data-theme={theme} className={`${geist.variable} ${mono.variable} ${bricolage.variable} ${archivo.variable}`}>
      <body className="grain min-h-dvh">
        <LogoDefs />
        <div className="sky" aria-hidden />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
