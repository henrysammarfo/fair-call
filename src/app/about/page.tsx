import type { Metadata } from 'next';
import { AboutPage } from '@/components/v10/AboutPage';
export const metadata: Metadata = { title: 'About', description: 'Why Fair Call exists, who builds it, and where it runs today.' };
export default function About() { return <AboutPage />; }
