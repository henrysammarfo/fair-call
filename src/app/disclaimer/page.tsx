import type { Metadata } from 'next';
import { LegalPage } from '@/components/v10/LegalPage';
export const metadata: Metadata = { title: 'Test money and risk', description: 'Ticket uses test USDC on Solana devnet. Not audited.' };
export default function Disclaimer() {
  return <LegalPage doc={{ slug: 'disclaimer', title: 'Test money and risk', updated: '5 December 2026', lede: 'Please read this before you stake.', sections: [
    ['Devnet test money', ['Ticket runs on Solana devnet. The USDC you see is mUSDC, a devnet test token from the pm-AMM faucet, with no cash value. New no-wallet accounts get $25 of it once. Solflare users can ask the pm-AMM devnet faucet for 1,000 mUSDC once an hour.']],
    ['You can only lose what you stake', ['A stake on the losing side is lost. You can never lose more than you put in. A voided ticket refunds every stake.']],
    ['Not audited', ['Neither the ticket_oracle program nor pm-AMM has been audited. Treat everything here as an experiment.']],
    ['Your responsibility', ['You choose every ticket. Read the locked rule and its source before you stake. Check the source yourself after the result.']],
  ] }} />;
}
