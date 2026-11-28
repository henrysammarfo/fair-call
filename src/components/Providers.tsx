'use client';
import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { SessionProvider } from '@/lib/client/session';
import { ToastHost } from './Toast';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SessionProvider>
        <ToastHost>{children}</ToastHost>
      </SessionProvider>
    </MotionConfig>
  );
}
