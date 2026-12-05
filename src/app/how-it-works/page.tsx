import type { Metadata } from 'next';
import Link from 'next/link';
import { ReadPage, Block } from '@/components/home/ReadPage';
import { RiskNote } from '@/components/ticket/parts';
export const metadata: Metadata = { title: 'How it works', description: 'How a Ticket is listed, staked, settled and paid, step by step, on Solana devnet.' };
export default function How() {
  return (
    <ReadPage kicker="How it works" title={<>Four taps in.<br />One rule out.</>} lede="Every ticket is a yes or no question with a public source. The rule is written first, its hash is locked on Solana, and only then can anyone stake.">
      <Block n="01" h="A ticket is listed with its rule locked">
        <p>Ticket creates a pm-AMM bet vault and, in the same transaction, a rule account in the ticket_oracle program holding the rule hash and what can settle it: a Pyth price account and strike, an official source, or two leg tickets. The vault names ticket_oracle as its only resolver, and the rule cannot change after the first stake.</p>
      </Block>
      <Block n="02" h="You pick Yes or No">
        <p>Open a ticket, tap Yes or No, pick an amount, confirm. With Google or email sign in, your Ticket wallet signs for you. With Solflare, you sign the stake yourself. Stakes go straight into the vault on chain. Ticket adds $1 to each side when it lists a ticket so the pool can open; that seed is left out of every number we show.</p>
      </Block>
      <Block n="03" h="Staking closes, the pool opens">
        <p>When staking closes, the vault launches. The odds start at the stake ratio. Part of the pot becomes pm-AMM liquidity that outside traders can trade against; pm-AMM caps that part so a winner never gets back less than they staked. Staking itself has no fee. Outside traders pay pm-AMM&apos;s 2% swap fee and half of it flows into the pot.</p>
      </Block>
      <Block n="04" h="The rule writes the result">
        <p><b>Price:</b> after the end time anyone can settle it by passing the Pyth price account named in the rule. The price must be fully verified and published between the end time and 3 minutes after it. Above the strike is Yes; at or below is No. If there is no valid price in that window, nobody can settle it and it voids.</p>
        <p><b>Official:</b> our attester key reads the named page (Federal Reserve, BLS, BCRA, TCMB, PGL). The page address, the number and a sha256 of the page are saved, and the sha256 goes on chain with the result.</p>
        <p><b>Combo:</b> anyone can settle it once both legs have settled. If either leg is voided, the combo cannot settle and refunds.</p>
      </Block>
      <Block n="05" h="Winners collect">
        <p>Winners split everything the vault holds, in proportion to their stake: pot × your stake ÷ the winning side&apos;s total. pm-AMM rounds down, so a few millionths of a dollar can stay behind. A ticket nobody settles in time is voided after its grace period and every stake is refunded. See the maths in <a className="underline" href="https://github.com/henrysammarfo/fair-call/blob/ticket/docs/TICKET-MATHS.md">TICKET-MATHS.md</a>.</p>
      </Block>
      <RiskNote />
      <p className="text-center"><Link href="/now" className="press inline-flex h-[52px] items-center rounded-full bg-ink px-6 text-[16px] font-semibold text-page">See what is open</Link></p>
    </ReadPage>
  );
}
