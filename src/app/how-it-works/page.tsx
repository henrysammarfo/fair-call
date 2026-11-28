import type { Metadata } from 'next';
import { HowPage } from '@/components/v10/HowPage';
export const metadata: Metadata = { title: 'How it works', description: 'Rules lock first, three referees must quote the source, and every verdict is a receipt on Solana.' };
export default function HowItWorks() { return <HowPage />; }
