import { sourceAllowed } from '@/lib/rules';
import { withUser, ok, fail, handle } from '@/lib/server/api';
import { createMarket, listMarkets, MIN_SECONDS } from '@/lib/server/markets';
export const runtime = 'nodejs';
export const maxDuration = 60;
const CATS = ['Money', 'Tech', 'Sport', 'World', 'Weather', 'Culture'];
const s = (v: unknown, n: number) => String(v ?? '').replace(/\s*[\u2013\u2014]\s*/g, ', ').trim().slice(0, n);

export async function GET(req: Request) {
  return handle(async () => {
    const u = new URL(req.url);
    const page = Number(u.searchParams.get('page') || 1);
    return ok(await listMarkets({ status: u.searchParams.get('status') || 'open', category: u.searchParams.get('category') || undefined, page: Number.isFinite(page) ? page : 1, search: u.searchParams.get('q') || undefined }));
  });
}

export async function POST(req: Request) {
  return withUser(req, async (user) => {
    const b = await req.json().catch(() => null);
    const card = {
      question: s(b?.question, 200), yes_means: s(b?.yes_means, 400), no_means: s(b?.no_means, 400), unclear_rule: s(b?.unclear_rule, 400),
      category: CATS.includes(b?.category) ? b.category : 'World',
      sources: (Array.isArray(b?.sources) ? b.sources : []).slice(0, 3).map((x: { name?: string; url?: string }) => ({ name: s(x?.name, 80), url: s(x?.url, 300) }))
        .filter((x: { url: string }) => /^https:\/\/[^\s]+$/.test(x.url)),
    };
    const deadline = new Date(String(b?.deadline ?? ''));
    if (card.question.length < 8 || !card.question.endsWith('?')) return fail('The question should be a full sentence that ends with a question mark.');
    if (card.yes_means.length < 5 || card.no_means.length < 5) return fail('Say what Yes means and what No means.');
    if (!card.sources.length) return fail('Add at least one source web page that will show the answer.');
    const bad = card.sources.filter((x: { url: string }) => !sourceAllowed(x.url));
    if (bad.length) return fail(`Use trusted sources only (for example CoinGecko, CoinMarketCap, Coinbase, Binance, Yahoo Finance, Reuters, BBC, ESPN or an official site). Not allowed: ${bad.map((x: { url: string }) => new URL(x.url).hostname).join(', ')}.`);
    if (Number.isNaN(deadline.getTime()) || deadline.getTime() < Date.now() + (MIN_SECONDS - 30) * 1000) return fail('The deadline must be at least 5 minutes away.');
    const made = await createMarket(user.id, { ...card, token: b?.token === 'FCALL' ? 'FCALL' : 'USDC', unclear_rule: card.unclear_rule || 'If the sources disagree or say nothing, nobody wins and everyone gets back what they put in.', deadline });
    return ok(made, 201);
  }, { write: true });
}
