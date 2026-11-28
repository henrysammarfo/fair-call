import { ImageResponse } from 'next/og';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Fair Call: bet on anything, every call comes with proof';
export default function OG() {
  return new ImageResponse(
    <div style={{ width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, color: '#f5f5f7',
      background: 'radial-gradient(60% 70% at 15% 30%, rgba(255,107,31,.75), transparent 70%), radial-gradient(55% 60% at 90% 20%, rgba(18,76,242,.8), transparent 70%)', backgroundColor: '#050507' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <svg width="84" height="84" viewBox="0 0 64 64"><rect x=".5" y=".5" width="63" height="63" rx="18" fill="#141418" stroke="rgba(255,255,255,.3)" /><g transform="translate(6.8 0) skewX(-12)"><rect x="19" y="15" width="10" height="34" rx="5" fill="#f4f4f5" /><path d="M35 28h10v16a5 5 0 0 1-10 0Z" fill="#f4f4f5" /><path d="M35 20a5 5 0 0 1 10 0v8H35Z" fill="#4ade80" /></g></svg>
        <span style={{ fontSize: 44, fontWeight: 700, letterSpacing: -1.5 }}>faircall</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', fontSize: 84, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>
        <span>Bet on anything.</span><span style={{ display: 'flex' }}>Every call comes with&nbsp;<span style={{ color: '#4ade80' }}>proof.</span></span>
      </div>
      <span style={{ fontSize: 26, color: '#c9c9d1' }}>Rules locked on Solana · 3 referees must quote · receipts for every verdict</span>
    </div>, size);
}
