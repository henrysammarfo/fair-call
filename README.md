# Ticket

**Pick a side on what happens next. Every ticket names its source and locks its rule on Solana before the first stake, so the result is never up for debate.**

Built for the Solana Perps & Prediction Markets hackathon (December 2026) by Henry Sam Marfo, a student in Accra, Ghana. **Everything runs on Solana devnet with Circle devnet USDC that has no cash value. Not audited.**

| | |
|---|---|
| **Live app** | [ticket-fun.vercel.app](https://ticket-fun.vercel.app) |
| **Our Solana program (devnet)** | `ticket_oracle` [`4hLmjUjqi3izKTsWrgh4zML5KdRcrWQRpnxNn8YXuBDS`](https://explorer.solana.com/address/4hLmjUjqi3izKTsWrgh4zML5KdRcrWQRpnxNn8YXuBDS?cluster=devnet) |
| **Market program we build on** | pm-AMM Bet Vault v2 [`GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y`](https://explorer.solana.com/address/GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y?cluster=devnet) |
| **USDC mint (Circle, Solana devnet)** | [`4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`](https://explorer.solana.com/address/4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU?cluster=devnet) |
| **Source** | this repo, [henrysammarfo/ticket-fun](https://github.com/henrysammarfo/ticket-fun) (MIT). Built on [Fair Call](https://github.com/henrysammarfo/fair-call) at commit `25b6ddb`. |

## The problem and who has it
Prediction apps are great at taking a bet and bad at ending one. A market says "Will X happen?", and when the day comes people argue about what counted, which source wins, and who gets to decide. Polymarket's own dispute fights (UMA votes on wording) are the famous cases; in friend groups it is worse, because nobody even wrote the rule down.

The people who feel this most are casual fans of real numbers: someone who follows the Fed, a CPI print, the peso, SOL's price, or a CS2 final, and wants a small, quick, fair ticket on it without learning how trading markets work.

## What Ticket does
* **Only questions with a public answer.** Every ticket names one official source: the Federal Reserve, the US Bureau of Labor Statistics, Argentina's central bank, Turkey's central bank, the PGL Major for CS2, or the Pyth SOL/USD price on Solana.
* **The rule is written down and locked before anyone stakes.** The strike, the source, the time window and a proof code of the full text go on Solana. Our program refuses to write a rule once anyone has staked, so nobody can change it later, including us.
* **You can only lose what you stake. No liquidation.** A ticket is a fixed stake, not a leveraged trade. If your side loses, you lose that amount and nothing more. If the ticket cannot be settled, everyone is refunded.
* **Four taps or fewer.** Open a ticket, pick Yes or No, pick an amount, confirm.
* **The losing side pays the winners.** Each ticket is a shared money pool on pm-AMM, the market program we build on. The more people back one side, the lower its odds. Ticket takes no fee. People who later buy and sell on pm-AMM itself pay pm-AMM's 2% fee, and half of it goes back into the pool.
* **If nobody can settle it, everyone gets their money back.** After a waiting period anyone can void the ticket on chain.
* **No wallet needed.** Sign in with email or Google and Ticket makes you a practice wallet with $5 of Circle devnet USDC from its treasury, and pays the network fees. Or sign in with Solflare and use your own wallet. You can also get Circle devnet USDC from [Circle's faucet](https://faucet.circle.com).

## Built on Fair Call: what is new since 25b6ddb
This repository is Ticket's public source (branch `main`), with the full git history from Fair Call. **Fair Call** itself stays in its own repo, [henrysammarfo/fair-call](https://github.com/henrysammarfo/fair-call), default branch `master`, commit `25b6ddb` — that repo and its root README are left untouched, because they are the Dev3pack submission. Fair Call let friends bet on questions that three AI referees settled. Everything below was built for this hackathon after that commit (5 to 6 December 2026).

| Kept from Fair Call | New for this hackathon |
|---|---|
| The look and feel of the app (layouts, components, icons), email and Google sign-in, session handling, the database setup | `ticket_oracle`, our own Solana program: locks rules, reads Pyth prices, records official results |
| | Tickets on the pm-AMM bet vault instead of Fair Call's own market program |
| | The ticket slate: Fed, CPI, ARS, TRY, CS2, combos, and a new SOL ticket every half hour listed and settled by a keeper |
| | Solflare sign-in, a practice wallet per account, $5 practice money from a treasury, Circle devnet USDC |
| | A public numbers page that counts real people only |

Removed on purpose: the AI referees, Fair Call's own token, and the "write your own question" flow. Ticket does not ask an AI who won.

## How a result is decided
| Kind | Who can settle | How |
|---|---|---|
| Price (SOL) | anyone | The program reads Pyth's on-chain SOL/USD account and checks the owner, feed, exponent, full verification and that the price was published 0–180 s after the end. Strictly above the strike is Yes; a tie is No. |
| Official (Fed, CPI, FX, CS2) | the attester key only | The server reads the named page at settle time, and the program stores a sha256 of what it read. The URL, the value and the hash are shown on the ticket. **This trusts the attester**; the rule and evidence are public so a wrong call is visible. |
| Combo (two legs) | anyone | Both leg tickets must be settled on chain. Yes only if both legs hit. If a leg was voided, the combo voids and refunds. |

Full maths with source references: [`docs/TICKET-MATHS.md`](docs/TICKET-MATHS.md). What is listed and why: [`docs/INVENTORY.md`](docs/INVENTORY.md).

## What is live on devnet now
* Fed rate decision 9 Dec, US CPI 10 Dec, USD/ARS 10 Dec, USD/TRY 11 Dec, two combos, and a new SOL price ticket every half hour (listed, launched and settled by a keeper). All use Circle devnet USDC.
* Official tickets (Fed, CPI, rates, CS2) close for staking before 8 Dec 21:00 Accra but are settled after it (9 to 13 Dec), still inside the judging window.
* The CS2 Major final ticket is written and becomes listable after 06:05 UTC on 6 Dec (pm-AMM allows at most 7 days of staking). **Not live until then.**
* Older tickets opened on pm-AMM's practice USDC stay readable and still pay their stakers, but are no longer offered to new people.
* Real stakes made through the app and the API, with receipts on Solana Explorer.

## Proof it works
Rust unit tests 6/6, local-validator tests against the real pm-AMM binary 37/37, app and API tests 17/17, load tests with 0 errors, and checks on phone and desktop sizes. The deployed program matches the local build byte for byte. Everything, including what is *not* tested, is in [`TESTING.md`](TESTING.md).

## What is on chain
Money, stakes, rules and results are on Solana; the database is an index. The full list, what we can and cannot change, and a script that checks our records against the chain are in [`docs/ON-CHAIN-AUDIT.md`](docs/ON-CHAIN-AUDIT.md).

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
