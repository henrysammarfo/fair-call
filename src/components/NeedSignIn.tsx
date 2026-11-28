'use client';
import { LogIn } from '@/components/icons';
import { Empty, LinkButton, Skeleton } from './ui';
import { useSession } from '@/lib/client/session';
import type { ReactNode } from 'react';
export function NeedSignIn({ children, next, why }: { children: ReactNode; next: string; why: string }) {
  const { me, loading } = useSession();
  if (loading && !me) return <div className="space-y-4" aria-busy="true"><Skeleton className="h-10 w-48" /><Skeleton className="h-64 w-full rounded-[24px]" /></div>;
  if (!me) return <Empty icon={<LogIn className="size-7" />} title="Sign in first" text={why} action={<LinkButton href={`/login?next=${encodeURIComponent(next)}`}>Sign in</LinkButton>} />;
  return <>{children}</>;
}
