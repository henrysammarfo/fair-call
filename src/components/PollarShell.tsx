'use client';
import { PollarProvider } from '@pollar/react';
import '@pollar/react/styles.css';
import type { ReactNode } from 'react';
// Pollar is mounted only on the screens that use it (sign in, and your money page), so other pages load faster.
const pollarKey = process.env.NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY ?? '';
export function PollarShell({ children }: { children: ReactNode }) {
  return <PollarProvider client={{ apiKey: pollarKey, stellarNetwork: 'testnet' }}>{children}</PollarProvider>;
}
