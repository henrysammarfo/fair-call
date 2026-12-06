import type { Metadata } from 'next';
import { LegalPage } from '@/components/v10/LegalPage';
export const metadata: Metadata = { title: 'Practice money and risk', description: 'Ticket uses practice USDC on Solana devnet. Not audited.' };
export default function Disclaimer() {
  return <LegalPage doc={{ slug: 'disclaimer', title: 'Practice money and risk', updated: '5 December 2026', lede: 'Runs on Solana devnet, no real money. Please read this before you stake.', sections: [
    ['Practice money only', ['Runs on Solana devnet, no real money. New tickets use Circle\'s official Solana-devnet USDC (mint 4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU). Practice money is $5 of that token, sent once from Ticket\'s treasury. Accounts opened earlier keep what they were given. You can also get it from the official faucet at faucet.circle.com. A few older tickets were opened with pm-AMM\'s practice USDC (3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ) still resolve and pay out in that mint. Neither token has cash value.']],
    ['You can only lose what you stake', ['A stake on the losing side is lost. You can never lose more than you put in. A voided ticket refunds every stake.']],
    ['Not audited', ['Neither the ticket_oracle program nor pm-AMM has been audited. Treat everything here as an experiment.']],
    ['Your responsibility', ['You choose every ticket. Read the locked rule and its source before you stake. Check the source yourself after the result.']],
  ] }} />;
}
