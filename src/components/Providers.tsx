'use client';
import type { ReactNode } from 'react';
import { SessionProvider } from '@/lib/client/session';
import { ToastHost } from './Toast';
import { MotionRoot } from './motion';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionRoot>
      <SessionProvider>
        <ToastHost>{children}</ToastHost>
      </SessionProvider>
    </MotionRoot>
  );
}
