import type { Metadata } from 'next';
import { LegalPage } from '@/components/v10/LegalPage';
export const metadata: Metadata = { title: 'Test USDC', description: 'Fair Call uses test USDC on Solana devnet. It is not gambling and has no cash value.' };
export default function Disclaimer() {
  return <LegalPage doc={{ slug: 'disclaimer', title: 'Test USDC, not gambling', updated: '28 November 2026', lede: 'Fair Call is a demo of fair, checkable rules for prediction markets. Every dollar on it is test USDC on Solana devnet. Nothing you do here can win or lose real money.', sections: [
    ['What "USDC (devnet test)" is', ['Fair Call balances are an SPL token on Solana devnet that we created and named "USDC (devnet test)" (mint 8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53, 6 decimals like USDC). It is not Circle\'s USDC and is not backed by anything. We use our own devnet mint so every new account and every new market can be funded instantly; Circle\'s devnet faucet only hands out small amounts by hand.']],
    ['No real money', ['Balances are devnet tokens that Fair Call gives you for free when you sign in. They cannot be bought with real money, sold, or cashed out. Devnet is a test network: its tokens have no market value by design.']],
    ['Not gambling, not financial advice', ['Because no stake of value is ever placed and no prize of value can be won, Fair Call is not a gambling service. Prices on a market are a game signal, not a forecast you should act on, and nothing on the site is financial, legal or investment advice.']],
    ['Why we built it this way', ['The point is to prove the process: rules locked before trading, three referees who must quote their sources, and a public receipt for every step. That can be shown fully with test USDC, without anyone risking theirs.']],
    ['Age and place', ['Fair Call is meant for people 18 and over. If a real-money version is ever built, it would need licences and checks for each country, including Ghana, before it could open. This demo is not that product.']],
    ['If gambling is a problem for you', ['If you or someone close to you is struggling with gambling, talk to someone you trust or a local support service. In Ghana, the Gaming Commission of Ghana lists responsible gaming resources.']],
  ] }} />;
}
