import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LoginView } from './view';
export const metadata: Metadata = { title: 'Sign in' };
export default function Page() { return <Suspense><LoginView /></Suspense>; }
