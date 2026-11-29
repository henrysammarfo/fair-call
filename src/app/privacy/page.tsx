import type { Metadata } from 'next';
import { LegalPage } from '@/components/v10/LegalPage';
export const metadata: Metadata = { title: 'Privacy', description: 'What Fair Call stores about you, why, and who processes it.' };
export default function Privacy() {
  return <LegalPage doc={{ slug: 'privacy', title: 'Privacy', updated: '28 November 2026', lede: 'Fair Call keeps as little about you as it can. This page lists exactly what is stored, why, and which services handle it.', sections: [
    ['What we store', ['Your Pollar user id, email, display name, sign-in method, profile picture choice and Pollar wallet addresses. A devnet wallet (a Solana devnet key, stored encrypted) that places your trades. Your sessions (we keep only a hash of the cookie, plus your browser user agent and expiry). The markets you make, your trades, claims and USDC (Circle devnet) moves.']],
    ['What is public', ['Markets, their locked rules, trades, verdicts and receipts are written to Solana devnet, which anyone can read. They show your devnet wallet address, not your name or email. Public pages on Fair Call show market activity but never your email.']],
    ['Your picture', ['If you sign in with Google, we keep the link to your Google profile photo and show it by default. You can pick one of our faces or upload a photo instead. Uploads are cropped, shrunk to 256 by 256 pixels and stored in Supabase Storage; only the small copy is kept. Your picture and first initial are shown next to markets you join, so other players can see who is in.']],
    ['Voice', ['If you use the microphone on the make page, the recording is sent once to ElevenLabs (or Whisper on Groq as a backup) to turn it into text, then discarded. We do not store audio.']],
    ['Services that process data', ['Pollar (sign in and wallets), Supabase (database and saved source pages), Groq (the AI referees and rule writer), Firecrawl (reading the source pages a market names), ElevenLabs (speech to text) and Vercel (hosting). Each only receives what it needs for its step.']],
    ['Cookies', ['One session cookie (fc_session) keeps you signed in. One preference cookie (fc_theme) remembers light or dark. No advertising or tracking cookies, and no analytics.']],
    ['Keeping and deleting', ['To delete your account and everything not on the blockchain, open an issue on GitHub or message the maker on X from the address you signed up with. Data on Solana devnet cannot be deleted by anyone, which is why it never includes your name or email.']],
  ] }} />;
}
