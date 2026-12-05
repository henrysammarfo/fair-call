import { Suspense } from 'react';
import type { Metadata } from 'next';
import { NowView } from './view';
export const metadata: Metadata = { title: 'Now', description: 'Tickets open right now, each with a rule locked on Solana before anyone stakes.' };
export default function Page() { return <Suspense><NowView /></Suspense>; }
