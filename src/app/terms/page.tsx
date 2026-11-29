import type { Metadata } from 'next';
import { LegalPage } from '@/components/v10/LegalPage';
export const metadata: Metadata = { title: 'Terms', description: 'The terms for using Fair Call, a USDC (Circle devnet) prediction market on Solana devnet.' };
export default function Terms() {
  return <LegalPage doc={{ slug: 'terms', title: 'Terms of use', updated: '28 November 2026', lede: 'Fair Call is a hackathon project built by Henry Sam Marfo in Accra, Ghana. By signing in or using the site you agree to these terms. They are short because the product is a demo that runs on USDC (Circle devnet).', sections: [
    ['What Fair Call is', ['Fair Call lets you ask a yes or no question, have an AI referee write the rules, lock those rules on Solana devnet, and trade USDC (Circle devnet) on the answer. Three AI referees read the named sources after the deadline and settle the market. Every step leaves a public receipt.']],
    ['USDC (Circle devnet) only', ['All balances are USDC (Circle devnet) on Solana devnet. They have no cash value, cannot be bought, and cannot be withdrawn as real money. Nothing on Fair Call is a bet, a wager, an investment or financial advice. See the USDC (Circle devnet) page for the full notice.']],
    ['Your account', ['You sign in through Pollar (email or Google). You are responsible for what you do with your account. Do not try to break, overload, or get around the limits of the service, its referees, or its Solana program.']],
    ['Questions you create', ['Markets you make are public, and their rules are written to a public blockchain, so they cannot be deleted. Do not create questions that are hateful, harassing, about private people, about anyone’s death or harm, or that break the law. We may hide any market from the site at any time.']],
    ['Referee decisions', ['Verdicts come from AI models reading public web pages. They can be wrong. When the referees disagree or the sources are unclear, the market follows its locked "if unclear" rule. Since no real money is involved, there is no appeal or compensation.']],
    ['No warranty', ['Fair Call is provided as is, without any warranty. It is a hackathon build: it may go offline, lose data, or reset devnet balances at any time. To the fullest extent the law allows, the maker is not liable for any loss arising from using it.']],
    ['Open source', ['The code is released under the MIT License. That license covers the code; these terms cover using the hosted site.']],
    ['Changes', ['We may update these terms. The date at the top shows the latest version. Using the site after a change means you accept the new terms.']],
  ] }} />;
}
