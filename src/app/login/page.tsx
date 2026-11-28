import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LoginView } from './view';
import { PollarShell } from '@/components/PollarShell';
export const metadata: Metadata = { title: 'Sign in' };
export default function Page() { return <PollarShell><Suspense><LoginView /></Suspense></PollarShell>; }
