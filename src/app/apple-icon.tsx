import { ImageResponse } from 'next/og';
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';
export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: 180, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(#26262d,#0b0b0e)' }}>
      <svg width="160" height="160" viewBox="0 0 64 64"><g transform="rotate(-14 32 32)"><path d="M14 22a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v4.2a5.8 5.8 0 0 0 0 11.6V42a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4v-4.2a5.8 5.8 0 0 0 0-11.6Z" fill="#eceef3" /><path d="M38 21.5v21" stroke="#0b0b0e" strokeOpacity=".35" strokeWidth="1.6" strokeDasharray="2.2 2.6" strokeLinecap="round" /><circle cx="26" cy="32" r="4.6" fill="#4ade80" /></g></svg>
    </div>, size);
}
