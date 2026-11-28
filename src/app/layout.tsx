import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { Inter, Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const display = Geist({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://faircall-app.vercel.app'),
  title: { default: 'Fair Call: prediction markets with a referee you can check', template: '%s · Fair Call' },
  description: 'Ask a question, bet Yes or No with practice dollars on Solana, and get a verdict from three AI referees who must quote their sources. Every step is on the public record.',
  openGraph: { title: 'Fair Call', description: 'Prediction markets with a referee you can check.', type: 'website' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#07090f' }, { media: '(prefers-color-scheme: light)', color: '#f4f6fb' }] };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Theme lives in a plain cookie (no local storage). Dark is the default.
  const theme = (await cookies()).get('fc_theme')?.value === 'light' ? 'light' : 'dark';
  return (
    <html lang="en" data-theme={theme} className={`${inter.variable} ${display.variable} ${mono.variable}`}>
      <body className="min-h-dvh">
        <div className="sky" aria-hidden />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
