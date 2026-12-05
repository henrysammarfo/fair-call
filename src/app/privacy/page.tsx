import type { Metadata } from 'next';
import { LegalPage } from '@/components/v10/LegalPage';
export const metadata: Metadata = { title: 'Privacy', description: 'What Ticket stores about you and why.' };
export default function Privacy() {
  return <LegalPage doc={{ slug: 'privacy', title: 'Privacy', updated: '5 December 2026', lede: 'Ticket keeps the least it can to run your account.', sections: [
    ['What we store', ['Your name, email and profile photo from Google or email sign in (through Pollar), or your Solflare wallet address. A Ticket wallet address for you, with its key encrypted on our server. Your stakes, payouts and their Solana transaction signatures. Session records (a hashed cookie id, when it was made, when it ends).']],
    ['What is public', ['Everything on Solana devnet is public: stake amounts, wallet addresses, and every transaction. Your name and email are not put on chain.']],
    ['Cookies', ['One secure, http-only session cookie keeps you signed in. We do not use advertising or tracking cookies. Nothing important is kept only in your browser.']],
    ['Who we share with', ['Pollar runs sign in. Neon hosts the database. Vercel hosts the site. Helius provides the Solana RPC. We do not sell your data.']],
    ['Deleting your data', ['Open an issue on GitHub or contact Henry Sam Marfo on X and we will delete your account record. On-chain data cannot be deleted.']],
  ] }} />;
}
