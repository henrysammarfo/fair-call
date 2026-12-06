import type { Metadata } from 'next';
import { LegalPage } from '@/components/v10/LegalPage';
export const metadata: Metadata = { title: 'Terms', description: 'The terms for using Ticket, a yes or no ticket app on Solana devnet.' };
export default function Terms() {
  return <LegalPage doc={{ slug: 'terms', title: 'Terms of use', updated: '5 December 2026', lede: 'Runs on Solana devnet, no real money. Ticket is a hackathon project built by Henry Sam Marfo in Accra, Ghana. By signing in or using the site you agree to these terms.', sections: [
    ['What Ticket is', ['Ticket lists yes or no questions about real numbers: a SOL price at a set time, an official economic print, a central bank exchange rate, an esports result, or a combo of two of those. Each ticket has a written rule whose proof code is locked on Solana before anyone stakes. Stakes go into a shared money pool, and the ticket settles by its rule.']],
    ['Practice money only', ['All balances are Circle devnet USDC (mint 4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU) on Solana devnet, except a few older tickets that still settle in pm-AMM\'s practice USDC. They have no cash value, cannot be bought, and cannot be withdrawn as real money. Nothing on Ticket is investment or financial advice. Ticket does not run on mainnet.']],
    ['You can only lose what you stake', ['When you stake on a side, that stake is locked in the pool until the ticket settles or is refunded. If your side loses, you lose that stake and nothing more. If a ticket cannot be settled by its rule, it is voided and every stake can be refunded.']],
    ['Not audited', ['The Ticket program and the pm-AMM program it uses have not been audited. Bugs may exist. You are responsible for your own tickets. Only stake what you are happy to lose.']],
    ['Your account', ['You sign in with Google or email through Pollar, or with your Solflare wallet. You are responsible for what you do with your account. Do not try to break, overload, or get around the limits of the service or its programs.']],
    ['How results are decided', ['Price tickets settle from the Pyth price account named in the rule, by anyone, with no Ticket key involved. Official tickets are settled by Ticket\'s operator from the named official page; the page address, the value read, and a proof code of that page are saved with the result. Combos settle from their two legs. Results can be wrong if a source is wrong.']],
    ['No warranty', ['Ticket is provided as is, without any warranty. It may go offline, lose data, or reset devnet balances at any time. To the fullest extent the law allows, the maker is not liable for any loss arising from using it.']],
    ['Changes', ['We may update these terms. The date at the top shows the latest version.']],
  ] }} />;
}
