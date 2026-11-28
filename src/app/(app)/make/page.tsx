import type { Metadata } from 'next';
import { MakeView } from './view';
export const metadata: Metadata = { title: 'Ask a question' };
export default function Page() { return <MakeView />; }
