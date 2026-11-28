import type { Metadata } from 'next';
import { PollarShell } from '@/components/PollarShell';
import { MeView } from './view';
export const metadata: Metadata = { title: 'Me' };
export default function Page() { return <PollarShell><MeView /></PollarShell>; }
