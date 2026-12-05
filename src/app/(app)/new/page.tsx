import type { Metadata } from 'next';
import { NewView } from './view';
export const metadata: Metadata = { title: 'New combo' };
export default function Page() { return <NewView />; }
