/** Circle's official Solana devnet USDC. New Ticket stakes use this mint only. */
export const USDC_MINT = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU';
/** pm-AMM's mock USDC. Kept only so tickets already opened with it can still resolve and pay out. */
export const MUSDC_MINT = '3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ';
export const CIRCLE_FAUCET = 'https://faucet.circle.com';
export const mintExplorer = (mint: string) => `https://explorer.solana.com/address/${mint}?cluster=devnet`;
export const shortMint = (mint: string) => `${mint.slice(0, 4)}…${mint.slice(-4)}`;
