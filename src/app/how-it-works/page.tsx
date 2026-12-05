import type { Metadata } from 'next';
import { HowPage } from '@/components/v10/HowPage';
export const metadata: Metadata = { title: 'How it works', description: 'The rule locks first, the named source decides, and every step is a receipt on Solana.' };
export default function HowItWorks() { return <HowPage />; }
