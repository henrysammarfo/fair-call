import type { Metadata } from 'next';
import { TicketsView } from './view';
export const metadata: Metadata = { title: 'My tickets' };
export default function Page() { return <TicketsView />; }
