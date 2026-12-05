import { ImageResponse } from 'next/og';
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';
export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: 180, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(#24242a,#0c0c0f)' }}>
      <svg width="150" height="150" viewBox="0 0 64 64"><path d="M13 17a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v2.4a3.6 3.6 0 0 0 0 7.2V29a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3v-2.4a3.6 3.6 0 0 0 0-7.2Z" fill="#eceef3" /><rect x="27" y="35" width="10" height="11" rx="2.5" fill="#f4f4f5" /><rect x="27" y="48" width="10" height="7" rx="2.5" fill="#4ade80" /></svg>
    </div>, size);
}
