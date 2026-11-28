'use client';
import { PollarProvider } from '@pollar/react';
import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { SessionProvider } from '@/lib/client/session';
import { ToastHost } from './Toast';

const pollarKey = process.env.NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY ?? '';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <PollarProvider client={{ apiKey: pollarKey, stellarNetwork: 'testnet' }}>
        <SessionProvider>
          <ToastHost>{children}</ToastHost>
        </SessionProvider>
      </PollarProvider>
    </MotionConfig>
  );
}
