// Shared words and numbers for the win card, the share page and the share image.
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://faircall-app.vercel.app').replace(/\/$/, '');
export const amount = (micro: string | number | bigint) => {
  const n = Number(micro) / 1e6;
  return n >= 1000 ? Math.round(n).toLocaleString('en-US') : n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
};
export const sideWord = (s: string | null) => (s === 'yes' ? 'Yes' : s === 'no' ? 'No' : '');
export const shareUrl = (id: string) => `${SITE}/share/win/${id}`;
export function shareText(c: { kind: string; side: string | null; payout: string; token: string }) {
  return c.kind === 'refund' ? 'Got my stake back on Fair Call. Every call comes with proof.' : `Called it: ${sideWord(c.side)}. Won ${amount(c.payout)} ${c.token} on Fair Call.`;
}
export const xIntent = (c: { id: string; kind: string; side: string | null; payout: string; token: string }) =>
  `https://x.com/intent/post?text=${encodeURIComponent(shareText(c))}&url=${encodeURIComponent(shareUrl(c.id))}`;
