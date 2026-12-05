import { siSolana, siSupabase, siElevenlabs, siGithub, siX, siNeon, siVercel } from 'simple-icons';

type Icon = { path: string; title: string };
function Simple({ icon, className = 'size-5' }: { icon: Icon; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d={icon.path} /></svg>;
}
export const SolanaMark = (p: { className?: string }) => <Simple icon={siSolana} {...p} />;
export const SupabaseMark = (p: { className?: string }) => <Simple icon={siSupabase} {...p} />;
export const ElevenMark = (p: { className?: string }) => <Simple icon={siElevenlabs} {...p} />;
export const GithubMark = (p: { className?: string }) => <Simple icon={siGithub} {...p} />;
export const XMark = (p: { className?: string }) => <Simple icon={siX} {...p} />;
export const NeonMark = (p: { className?: string }) => <Simple icon={siNeon} {...p} />;
export const VercelMark = (p: { className?: string }) => <Simple icon={siVercel} {...p} />;
/* Solflare is not in simple-icons: its official app icon (anza-xyz/wallet-adapter, 50x50) in one colour, like the other marks. */
export const SolflareMark = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 50 50" className={className} aria-hidden><rect width="50" height="50" rx="12" fill="currentColor" /><path d="M24.23,26.42l2.46-2.38,4.59,1.5c3.01,1,4.51,2.84,4.51,5.43,0,1.96-.75,3.26-2.25,4.93l-.46.5.17-1.17c.67-4.26-.58-6.09-4.72-7.43l-4.3-1.38h0ZM18.05,11.85l12.52,4.17-2.71,2.59-6.51-2.17c-2.25-.75-3.01-1.96-3.3-4.51v-.08h0ZM17.3,33.06l2.84-2.71,5.34,1.75c2.8.92,3.76,2.13,3.46,5.18l-11.65-4.22h0ZM13.71,20.95c0-.79.42-1.54,1.13-2.17.75,1.09,2.05,2.05,4.09,2.71l4.42,1.46-2.46,2.38-4.34-1.42c-2-.67-2.84-1.67-2.84-2.96M26.82,42.87c9.18-6.09,14.11-10.23,14.11-15.32,0-3.38-2-5.26-6.43-6.72l-3.34-1.13,9.14-8.77-1.84-1.96-2.71,2.38-12.81-4.22c-3.97,1.29-8.97,5.09-8.97,8.89,0,.42.04.83.17,1.29-3.3,1.88-4.63,3.63-4.63,5.8,0,2.05,1.09,4.09,4.55,5.22l2.75.92-9.52,9.14,1.84,1.96,2.96-2.71,14.73,5.22h0Z" fill="var(--c-page, #000)" /></svg>
);
/* Firecrawl and Pollar are not in simple-icons: plain monograms, no fake logos. */
export const FirecrawlMark = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d="M12 2c.6 3.2 4.8 5.6 4.8 10.4A4.8 4.8 0 0 1 12 17.2a4.8 4.8 0 0 1-4.8-4.8c0-2 1-3.4 2-4.4.2 1.6 1 2.6 2 2.8C10.6 8 11.4 4.6 12 2Zm-6 15.6h12V20H6z" /></svg>
);
export const PollarMark = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden><rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" /><path d="M9 17V7h4a3 3 0 0 1 0 6H9" fill="none" stroke="var(--c-page)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export const SITE = {
  program: '4hLmjUjqi3izKTsWrgh4zML5KdRcrWQRpnxNn8YXuBDS',
  programUrl: 'https://explorer.solana.com/address/4hLmjUjqi3izKTsWrgh4zML5KdRcrWQRpnxNn8YXuBDS?cluster=devnet',
  pmAmm: 'GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y',
  github: 'https://github.com/henrysammarfo/fair-call/tree/ticket',
  docs: 'https://github.com/henrysammarfo/fair-call/blob/ticket/README.md',
  x: 'https://x.com/_henrysammarfo',
};
