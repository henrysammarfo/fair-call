# Ticket

**Pick a side on what happens next. Every ticket names its source and locks its rule on Solana before the first stake, so the result is never up for debate.**

Built for the Solana Perps & Prediction Markets hackathon (December 2026) by Henry Sam Marfo, a student in Accra, Ghana. **Everything runs on Solana devnet with Circle devnet USDC that has no cash value. Not audited.**

| | |
|---|---|
| **Live app** | [ticket-fun.vercel.app](https://ticket-fun.vercel.app) |
| **Our Solana program (devnet)** | `ticket_oracle` [`4hLmjUjqi3izKTsWrgh4zML5KdRcrWQRpnxNn8YXuBDS`](https://explorer.solana.com/address/4hLmjUjqi3izKTsWrgh4zML5KdRcrWQRpnxNn8YXuBDS?cluster=devnet) |
| **Market program we build on** | pm-AMM Bet Vault v2 [`GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y`](https://explorer.solana.com/address/GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y?cluster=devnet) |
| **USDC mint (Circle, Solana devnet)** | [`4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`](https://explorer.solana.com/address/4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU?cluster=devnet) |
| **Source** | this repo, branch `ticket` (MIT) |

## The problem and who has it
Prediction apps are great at taking a bet and bad at ending one. A market says "Will X happen?", and when the day comes people argue about what counted, which source wins, and who gets to decide. Polymarket's own dispute fights (UMA votes on wording) are the famous cases; in friend groups it is worse, because nobody even wrote the rule down.

The people who feel this most are casual fans of real numbers: someone who follows the Fed, a CPI print, the peso, SOL's price, or a CS2 final, and wants a small, quick, fair ticket on it without learning order books.

## What Ticket does
* **Only questions with a public answer.** Each ticket names one official source: the Federal Reserve, the US Bureau of Labor Statistics, Argentina's central bank (BCRA), Turkey's central bank (TCMB), PGL for the CS2 Major, or Pyth's SOL/USD price on Solana.
* **The rule is locked before money moves.** Our program writes the rule (strike, source, feed, time window and a hash of the full text) to Solana, and refuses to do it once anyone has staked.
* **Four taps or fewer.** Open a ticket, pick Yes or No, pick an amount, confirm.
* **Odds come from the people in it.** Each ticket is a pm-AMM bet vault: stakes set the starting odds, the losing side's stakes pay the winners, and Ticket takes **no fee**. Outside traders on pm-AMM pay pm-AMM's 2% swap fee; half of it goes back into the pot.
* **If nobody can settle it, everyone is refunded**, by pm-AMM's permissionless void.
* **Sign in with email (no wallet needed) or Solflare.** Email accounts get a managed devnet wallet and $25 of Circle devnet USDC from Ticket's treasury; we pay the fees. You can also get USDC from [Circle's faucet](https://faucet.circle.com).

## How a result is decided
| Kind | Who can settle | How |
|---|---|---|
| Price (SOL) | anyone | The program reads Pyth's on-chain SOL/USD account and checks the owner, feed, exponent, full verification and that the price was published 0–180 s after the end. Strictly above the strike is Yes; a tie is No. |
| Official (Fed, CPI, FX, CS2) | the attester key only | The server reads the named page at settle time, and the program stores a sha256 of what it read. The URL, the value and the hash are shown on the ticket. **This trusts the attester**; the rule and evidence are public so a wrong call is visible. |
| Combo (two legs) | anyone | Both leg tickets must be settled on chain. Yes only if both legs hit. If a leg was voided, the combo voids and refunds. |

Full maths with source references: [`docs/TICKET-MATHS.md`](docs/TICKET-MATHS.md). What is listed and why: [`docs/INVENTORY.md`](docs/INVENTORY.md).

## What is live on devnet now
* Fed rate decision 9 Dec, US CPI 10 Dec, USD/ARS 10 Dec, USD/TRY 11 Dec, two combos, and a new SOL price ticket every half hour (listed, launched and settled by a keeper).
* The CS2 Major final ticket is written and becomes listable on 6 Dec (pm-AMM allows at most 7 days of staking).
* Real stakes made through the app and the API, with receipts on Solana Explorer.

## Proof it works
Rust unit tests 6/6, local-validator tests against the real pm-AMM binary 37/37, app and API tests 17/17, load tests with 0 errors, and checks on phone and desktop sizes. The deployed program matches the local build byte for byte. Everything, including what is *not* tested, is in [`TESTING.md`](TESTING.md).

## Risks you should know
* Devnet only, test money only. **Not audited**, and pm-AMM says it has no third-party audit either.
* Official tickets trust one attester key.
* A winner's payout is an estimate until the result; outside trading can change how much above their stake a winner gets (pm-AMM is designed so a winner never gets less than their stake, less 1 micro-unit of rounding).
* You are responsible for checking the rule and source before you stake. Prediction markets are restricted in some countries; check your local rules before using any real-money version of an app like this.

## Architecture
Next.js 15 app on Vercel · Neon Postgres (accounts, sessions, stakes, receipts; nothing important in the browser) · `ticket_oracle` Anchor program (rules and resolution) · pm-AMM Bet Vault v2 (stakes, odds, payouts) · Pyth push oracle · Pollar email sign-in · Wallet Standard for Solflare (plus the Solflare iPhone deep link).

## Run it yourself
```bash
npm install
cp .env.example .env.local   # fill in devnet values
npm run migrate              # Neon schema
npm run build && npm start
npm test                     # app and API tests against the running server
npm run test:program         # Rust tests + local validator suite (needs solana-test-validator)
```

## Roadmap (not built)
* Fortnite Cash Cup tickets, once Epic publishes the event pages.
* More official sources (PPI, more currencies) and more price feeds.
* Several attesters who must agree before an official ticket settles.
* A public, always-on keeper instead of one machine.
* Mainnet, only after an audit.

## License
MIT
