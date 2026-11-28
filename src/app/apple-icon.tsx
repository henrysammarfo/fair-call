import { ImageResponse } from 'next/og';
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';
export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: 180, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(#24242a,#0c0c0f)' }}>
      <svg width="150" height="150" viewBox="0 0 64 64"><g transform="translate(6.8 0) skewX(-12)"><rect x="19" y="15" width="10" height="34" rx="5" fill="#f4f4f5" /><path d="M35 28h10v16a5 5 0 0 1-10 0Z" fill="#f4f4f5" /><path d="M35 20a5 5 0 0 1 10 0v8H35Z" fill="#4ade80" /></g></svg>
    </div>, size);
}
