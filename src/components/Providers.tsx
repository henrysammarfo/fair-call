'use client';
import { useEffect, type ReactNode } from 'react';
import { bindSpotlight } from '@/lib/client/spotlight';
import { SessionProvider } from '@/lib/client/session';
import { ToastHost } from './Toast';
import { MotionRoot } from './motion';

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => bindSpotlight(), []);
  return (
    <MotionRoot>
      <SessionProvider>
        <ToastHost>{children}</ToastHost>
      </SessionProvider>
    </MotionRoot>
  );
}
