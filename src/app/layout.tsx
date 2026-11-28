import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://faircall-app.vercel.app'),
  title: { default: 'Fair Call: prediction markets with a referee you can check', template: '%s · Fair Call' },
  description: 'Ask a question, bet Yes or No with practice dollars on Solana, and get a verdict from three AI judges who must quote their sources. Every step is on the public record.',
  openGraph: { title: 'Fair Call', description: 'Prediction markets with a referee you can check.', type: 'website' },
};
export const viewport: Viewport = { themeColor: '#f5f8fd', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-dvh">
        <div className="sky" aria-hidden />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
