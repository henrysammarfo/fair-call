import type { Metadata } from 'next';
import { ReadPage, Block } from '@/components/home/ReadPage';
import { SITE } from '@/components/site/brands';
export const metadata: Metadata = { title: 'About', description: 'Why Ticket exists, who builds it, and what is live today.' };
export default function About() {
  return (
    <ReadPage kicker="About" title={<>Bets people argue about,<br />settled by a rule.</>} lede="Prediction markets lose trust when a result is decided after the fact. Ticket only lists questions with a public source and a rule locked on chain before the money comes in.">
      <Block n="Who" h="Built in Accra"><p>Ticket is built by Henry Sam Marfo, a university student in Accra, Ghana, for the Solana Perps &amp; Prediction Markets hackathon. It grew out of Fair Call, his earlier build, and keeps its app shell and design.</p></Block>
      <Block n="What is live" h="Live today on Solana devnet">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>The ticket_oracle program (<a className="underline" href={SITE.programUrl} target="_blank" rel="noreferrer">{SITE.program}</a>), resolving pm-AMM bet vaults.</li>
          <li>SOL price tickets every half hour from Pyth, official tickets on the Fed, US CPI, the peso and the lira, and two-leg combos.</li>
          <li>Google or email sign in with a Ticket wallet, or Solflare. Accounts and sessions live in a Postgres database (Neon), so you can sign in and out from any device.</li>
        </ul>
      </Block>
      <Block n="Not built" h="Roadmap (not built yet)">
        <ul className="list-disc space-y-1.5 pl-5"><li>Fortnite Cash Cup tickets (waiting on Epic&apos;s official event pages for December).</li><li>More currencies (Mexican peso, Indian rupee) once an official source we can check is available.</li><li>Mainnet. Ticket will not touch mainnet before an audit.</li></ul>
      </Block>
    </ReadPage>
  );
}
