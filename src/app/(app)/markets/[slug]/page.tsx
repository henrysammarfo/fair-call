import { MarketView } from './view';
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { return <MarketView slug={(await params).slug} />; }
