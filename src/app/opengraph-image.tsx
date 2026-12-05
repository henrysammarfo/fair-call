import { ImageResponse } from 'next/og';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Ticket: pick a side on what happens next, settled on Solana by a rule locked before anyone stakes';
export default function OG() {
  return new ImageResponse(
    <div style={{ width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, color: '#f5f5f7',
      background: 'radial-gradient(60% 70% at 15% 30%, rgba(255,107,31,.75), transparent 70%), radial-gradient(55% 60% at 90% 20%, rgba(18,76,242,.8), transparent 70%)', backgroundColor: '#050507' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <svg width="84" height="84" viewBox="0 0 64 64"><rect x=".5" y=".5" width="63" height="63" rx="18" fill="#141418" stroke="rgba(255,255,255,.3)" /><path d="M13 17a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v2.4a3.6 3.6 0 0 0 0 7.2V29a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3v-2.4a3.6 3.6 0 0 0 0-7.2Z" fill="#eceef3" /><rect x="27" y="35" width="10" height="11" rx="2.5" fill="#f4f4f5" /><rect x="27" y="48" width="10" height="7" rx="2.5" fill="#4ade80" /></svg>
        <span style={{ fontSize: 44, fontWeight: 700, letterSpacing: -1.5 }}>ticket</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', fontSize: 84, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>
        <span>Pick a side on</span><span style={{ display: 'flex' }}>what happens&nbsp;<span style={{ color: '#4ade80' }}>next.</span></span>
      </div>
      <span style={{ fontSize: 26, color: '#c9c9d1' }}>Rules locked on Solana · Pyth and official sources · a receipt for every step</span>
    </div>, size);
}
