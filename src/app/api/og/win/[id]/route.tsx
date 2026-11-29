import { ImageResponse } from 'next/og';
import { shareCard } from '@/lib/server/wins';
import { amount, sideWord, SITE } from '@/lib/share';
export const runtime = 'nodejs';

const W = 1200, H = 630;
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

/** The share image for one win: 1200 by 630, the size X and others show as a large card. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const c = await shareCard((await ctx.params).id).catch(() => null);
  if (!c) return new Response('Not found', { status: 404 });
  const refund = c.kind === 'refund';
  const tone = refund ? '#fbbf24' : '#4ade80';
  const q = clip(c.question, 120);
  const host = SITE.replace(/^https?:\/\//, '');
  return new ImageResponse(
    <div style={{ width: W, height: H, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', color: '#f5f5f7', backgroundColor: '#050507',
      backgroundImage: `radial-gradient(70% 90% at 100% 100%, ${refund ? 'rgba(251,191,36,.22)' : 'rgba(74,222,128,.24)'}, transparent 65%), radial-gradient(50% 60% at 0% 0%, rgba(143,180,255,.12), transparent 70%)` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <svg width="64" height="64" viewBox="0 0 64 64"><rect x=".5" y=".5" width="63" height="63" rx="18" fill="#141418" stroke="rgba(255,255,255,.3)" /><g transform="translate(6.8 0) skewX(-12)"><rect x="19" y="15" width="10" height="34" rx="5" fill="#f4f4f5" /><path d="M35 28h10v16a5 5 0 0 1-10 0Z" fill="#f4f4f5" /><path d="M35 20a5 5 0 0 1 10 0v8H35Z" fill="#4ade80" /></g></svg>
          <span style={{ fontSize: 38, fontWeight: 700, letterSpacing: -1.2 }}>faircall</span>
        </div>
        <span style={{ display: 'flex', fontSize: 20, letterSpacing: 3, color: '#9d9daa', fontFamily: 'monospace' }}>{refund ? 'STAKE RETURNED' : 'SETTLED WITH PROOF'}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <span style={{ display: 'flex', fontSize: q.length > 80 ? 44 : 54, fontWeight: 600, lineHeight: 1.12, letterSpacing: -1.6, color: '#d0d0d8', maxWidth: 1000 }}>{q}</span>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 36 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ display: 'flex', fontSize: 20, letterSpacing: 3, color: '#9d9daa', fontFamily: 'monospace' }}>{refund ? 'NO CLEAR ANSWER' : 'CALLED IT'}</span>
            <span style={{ display: 'flex', fontSize: 96, fontWeight: 800, letterSpacing: -4, lineHeight: 1, color: tone }}>{refund ? 'Refunded' : sideWord(c.side)}</span>
          </div>
          <div style={{ display: 'flex', width: 2, height: 110, backgroundColor: 'rgba(255,255,255,.14)' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ display: 'flex', fontSize: 20, letterSpacing: 3, color: '#9d9daa', fontFamily: 'monospace' }}>{refund ? 'BACK IN WALLET' : 'PAYOUT'}</span>
            <span style={{ display: 'flex', alignItems: 'baseline', gap: 16, fontSize: 96, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>
              {refund ? '' : '+'}{amount(c.payout)}<span style={{ fontSize: 40, letterSpacing: -1, color: '#9d9daa', fontWeight: 700 }}>{c.token}</span>
            </span>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 24, color: '#9d9daa' }}>
        <span style={{ display: 'flex' }}>Rules locked on Solana. Three referees quote the source.</span>
        <span style={{ display: 'flex', color: '#f5f5f7', fontWeight: 600 }}>{host}</span>
      </div>
    </div>,
    { width: W, height: H, headers: { 'cache-control': 'public, max-age=300, s-maxage=300' } },
  );
}
