# Fair Call

**Bet on anything with friends. The rules are locked on Solana before the first bet, three AI referees settle it with quotes you can check, and if they can't agree, everyone gets their money back.**

Built for the Dev3pack Global Hackathon (27 to 29 November 2026) by Henry Sam Marfo, a student at Accra Technical University in Ghana. Everything runs on Solana devnet with test tokens that have no cash value.

| | |
|---|---|
| **Live app** | https://faircall-app.vercel.app |
| **Demo video (1:49, voiceover)** | https://faircall-app.vercel.app/demo/fair-call-demo.mp4 (also on the [v1.0-dev3pack release](https://github.com/henrysammarfo/fair-call/releases/tag/v1.0-dev3pack)) |
| **Our Solana program (devnet)** | [`9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo`](https://explorer.solana.com/address/9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo?cluster=devnet) |
| **Source code** | https://github.com/henrysammarfo/fair-call (MIT) |

---

## Contents

1. [Try it in 60 seconds](#try-it-in-60-seconds)
2. [The problem and who it is for](#the-problem-and-who-it-is-for)
3. [How it works in 4 steps](#how-it-works-in-4-steps)
4. [The life of a market](#the-life-of-a-market)
5. [Where the money goes: two tokens](#where-the-money-goes-two-tokens)
6. [Architecture](#architecture)
7. [How each sponsor track is used](#how-each-sponsor-track-is-used)
8. [How markets settle, and the safety rules](#how-markets-settle-and-the-safety-rules)
9. [Proof it works: tests](#proof-it-works-tests)
10. [Challenges we faced](#challenges-we-faced)
11. [Roadmap](#roadmap)
12. [Tech stack](#tech-stack)
13. [Run it yourself](#run-it-yourself)
14. [On chain addresses](#on-chain-addresses)
15. [Licence and legal](#licence-and-legal)

More detail lives in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (every part and every file) and [docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md) (the full flow in plain words).

---

## Try it in 60 seconds

No install, no wallet, no seed words. Every page works on a phone, in light or dark (Me, then Look).

1. **Open** https://faircall-app.vercel.app. The home page shows live markets, prices and the latest verdicts, all read from the database.
2. **See a settled market.** Press **Markets**, pick the **Settled** tab and open any market. That tab includes both USDC and FCALL markets, and cards marked **Refunded** when the referees could not agree. You will see the answer, the locked rules it was judged by, how each of the three referees voted, and the exact sentence each one quoted, marked **Found on page** only if it really is on the saved page.
3. **Press Listen.** ElevenLabs reads the verdict out loud: the answer, why, and the quote it rests on. Listen uses ElevenLabs text to speech, and only uses the device voice if that call fails.
4. **Press Verdict saved in our program.** Solana Explorer opens our program's account for that market. It holds the rules fingerprint (locked before any bet), the outcome, how many referees agreed, and fingerprints of the source pages and of every referee's full answer.
5. **Open a refunded market.** On the Settled tab, look for **Refunded**, or open this live example: https://faircall-app.vercel.app/markets/will-the-accra-metropolitan-assembly-announce-free-7228. The referees did not agree with checked quotes, so nobody won and the program paid every stake back from the market's vault.
6. **Make a market.** Sign in with Google or email through Pollar. New accounts get 2 USDC (Circle devnet) while the treasury holds some (it is refilled from Circle's faucet, so the welcome can pause), and **Get** on the Me page gives 100 free FCALL at any time. Open **Make**, type a yes or no question or press the mic and say it. The AI referee answers live, word by word, then shows a card with the rules: what Yes means, what No means, what happens if it is unclear, the sources and the deadline. Pick **Bet with: USDC or FCALL**, then press **Approve and lock**. The card links to the Solana transaction that locked the rules.
7. **Bet.** Open a market and tap Yes or No. It is a real devnet transaction and we pay the fees. **My bets** shows your stakes; **Proof** lists every verdict with its on chain receipts.
8. **Win.** When a market you bet on settles your way, the next time you open the app a **You won** card shows once, on any device (seen is saved in the database), with Collect, Share on X and a share image (`src/components/WinCelebration.tsx`, `src/app/api/og/win/[id]/route.tsx`). A refund shows a calm "You got your stake back" card instead.

---

## The problem and who it is for

Prediction markets live or die on one question: **who decides what happened?**

- In July 2026, Polymarket traders sued, saying a market's rules were changed after bets were placed. ([GamingToday](https://www.gamingtoday.com/news/lawsuit-against-polymarket-alleges-market-rules-were-changed-after-bets-were-placed/))
- Bloomberg found that nine wallets hold about half of the votes that settle Polymarket disputes. ([Moneycontrol / Bloomberg](https://www.moneycontrol.com/news/business/nine-anonymous-cryptocurrency-whales-dominate-polymarket-disputes-worth-billions-13931793.html))
- On Kalshi, staff are the final judge.

**Who it is for:** friends, classmates and small groups who want to bet on everyday questions (football, prices, weather, local news) without arguing about the result, and without needing to know what a crypto wallet is. We are building it Ghana first: the app ships with Accra and Ghana questions and times in GMT.

**What is new:** the rules are written in plain words, locked on chain before any money goes in, and the result is decided by three independent AI referees who must quote the source word for word. If they cannot agree, nobody loses.

---

## How it works in 4 steps

```mermaid
flowchart LR
    A["1. Ask a yes or no question<br/>typed or spoken"] --> B["2. AI drafts the rules<br/>you approve and lock them<br/>on Solana"]
    B --> C["3. Friends bet USDC or FCALL<br/>money waits in the market vault"]
    C --> D["4. At the deadline three AI referees<br/>read the named pages<br/>2 of 3 agree or everyone is refunded"]
```

1. **Ask.** Type or say a question, like "Will Bitcoin be above 100,000 dollars on Friday at 18:00 GMT?"
2. **Lock the rules.** An AI drafts plain rules: what counts as Yes, what counts as No, which pages decide it, and what happens if it is unclear. You edit and approve them. Their fingerprint goes into our Solana program **before anyone can bet**, so nobody, including us, can change them later.
3. **Bet.** People tap Yes or No. Each bet moves tokens into a vault that only our program controls.
4. **Settle.** After the deadline, three different AI models read only the pages named in the rules. A vote counts only if its quote is found word for word on the page. Two counted votes must agree. Winners split the pot; if there is no agreement, the program refunds every stake.

---

## The life of a market

```mermaid
stateDiagram-v2
    [*] --> Draft: question asked
    Draft --> Open: approve and lock, rules fingerprint written on chain
    Open --> Open: bets go into the vault
    Open --> Closed: betting cutoff, 10 minutes before the deadline
    Closed --> Judging: deadline passes on the Solana clock
    Judging --> Settled: 2 of 3 referees agree with checked quotes
    Judging --> Refunded: no agreement, or no source could be read
    Settled --> Paid: winners claim their share of the pot
    Refunded --> Paid: everyone claims their stake back
    Paid --> [*]
```

And the same story as a conversation between the parts:

```mermaid
sequenceDiagram
    actor U as You
    participant A as Fair Call app
    participant P as Solana program
    participant F as Firecrawl
    participant R as Three AI referees
    U->>A: Ask a question
    A->>U: Draft rules card
    U->>A: Approve and lock
    A->>P: create market with rules fingerprint and house seed
    U->>A: Bet Yes or No
    A->>P: bet moves tokens into the vault
    Note over A,P: Betting closes before the deadline
    A->>F: After the deadline, read only the named pages
    A->>R: Pages plus the price at the deadline
    R->>A: Three votes, each with a quote
    A->>A: Keep votes whose quote is on the page
    A->>P: settle with outcome, agree count, evidence and answers fingerprints
    U->>A: Collect
    A->>P: claim pays the winner share or the full refund
```

---

## Where the money goes: two tokens

Every market picks one token when it is made, and that choice is stored in the database (`markets.mint`) and in the program's market account. Bets, the vault, payouts and refunds all use that token. The program escrows any SPL token, so no program change was needed to add the second one.

| Token | What it is | How you get it |
|---|---|---|
| **USDC (Circle devnet)** | Circle's official devnet USDC, mint [`4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`](https://explorer.solana.com/address/4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU?cluster=devnet). We cannot mint it. | 2 USDC from the treasury when you first sign in, only while the treasury holds enough (`WELCOME_USD` and `welcomeFund` in `src/lib/server/users.ts`). If the treasury runs low, **Add USDC** on Me shows your address and a link to [faucet.circle.com](https://faucet.circle.com). |
| **FCALL (Fair Call token)** | Our own SPL token, 6 decimals, mint [`8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53`](https://explorer.solana.com/address/8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53?cluster=devnet), on chain name "Fair Call", symbol FCALL, [logo](https://faircall-app.vercel.app/tokens/fcall.png), [metadata](https://faircall-app.vercel.app/tokens/fcall.json). The treasury is the mint authority. | **Get** on Me: 100 FCALL once every 24 hours per account and per wallet, and at most 5 claims an hour from one network (IP stored only as a hash). Enforced on the server in Postgres, not in the browser (`src/app/api/faucet/fcall/route.ts`). |

```mermaid
flowchart TB
    CF["Circle devnet faucet"] -->|"funds"| T["Fair Call treasury"]
    T -->|"2 USDC welcome<br/>while the treasury has USDC"| S["Your Fair Call account"]
    T -->|"mints 100 FCALL<br/>once per 24 hours"| S
    T -->|"house seed per side<br/>1 USDC or 10 FCALL"| V["Market vault<br/>owned by the program"]
    S -->|"bet, minimum 1"| V
    V -->|"Yes or No wins:<br/>stake times pot divided by winning side"| W["Winners"]
    V -->|"No agreement:<br/>every stake back"| S
    PW["Your Pollar wallet"] <-->|"Add money and Send money"| S
```

- **Pool market, no fees.** Winners split the whole pot in proportion to their stake (`stake × pot ÷ winning side`, `program/src/lib.rs`). Fair Call takes nothing.
- **House seed.** A new market opens with the same small house stake on each side (1 USDC, or 10 FCALL) so the odds start at 50/50 (`src/lib/server/markets.ts`, `src/lib/server/chain.ts`). If the treasury holds too little USDC, the market opens with no seed.
- **Fees.** The treasury pays every Solana fee, so users never need SOL.

---

## Architecture

```mermaid
flowchart TB
    subgraph Phone["Your phone or browser"]
        UI["Fair Call web app<br/>Next.js and React"]
    end
    subgraph Vercel["Vercel"]
        API["Next.js server routes<br/>sessions, markets, bets, referees"]
    end
    subgraph Partners["Partner services"]
        PO["Pollar<br/>Google or email sign in and wallet"]
        FC["Firecrawl<br/>reads the named source pages"]
        GQ["Groq<br/>three referee models and the rule writer"]
        EL["ElevenLabs<br/>speech to text and text to speech"]
        CG["CoinGecko and Coinbase<br/>price at the deadline"]
    end
    subgraph Supa["Supabase"]
        DB[("Postgres<br/>users, markets, bets, verdicts")]
        ST["Storage<br/>page copies and profile photos"]
        RT["Realtime<br/>live bets and verdicts"]
        AU["Auth<br/>identity record per user"]
    end
    subgraph Sol["Solana devnet"]
        PG["Fair Call program<br/>9GC4UZ3g...PPo"]
        VA["Market vaults"]
        MT["USDC and FCALL mints"]
    end
    UI --> API
    UI --> PO
    API --> PO
    API --> FC
    API --> GQ
    API --> EL
    API --> CG
    API --> DB
    API --> ST
    API --> AU
    RT --> UI
    API -->|"treasury and referee sign"| PG
    PG --> VA
    VA --> MT
```

- **Web app and server:** Next.js 15 on Vercel. The server holds all keys; the browser never sees one.
- **Database:** Supabase Postgres is the only database (`src/lib/server/db.ts`; the code can also talk to a plain Postgres or a Neon URL, but production uses Supabase). Tables are in `db/*.sql`.
- **Solana program:** Anchor 1.2, Rust, `program/src/lib.rs`, four instructions: `create_market`, `bet`, `settle`, `claim`.
- **Referees:** `src/lib/server/referee.ts` (reading pages, checking quotes, counting votes) and `src/lib/server/ai.ts` (the three models: `openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`, on Groq).

Every file and route is listed in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Keys and custody (honest version)

- Each user gets a Solana account key made on our server, encrypted with AES-256-GCM and stored in the database. The server signs bets and claims for the user, so nobody has to manage a wallet. That is custodial, which is fine for devnet test tokens, and it is the first thing that changes before real money.
- Pollar handles identity and the user's own Pollar wallet. Pollar cannot yet sign calls into a custom Solana program, which is why this server key exists.
- The referee key is the only key that can settle a market. The treasury pays fees, holds the Circle devnet USDC for welcome grants and house seeds, and is the mint authority of FCALL.

---

## How each sponsor track is used

| Track | What Fair Call does with it | Where to check in the code |
|---|---|---|
| **Solana: Best App Overall** | Our own Anchor program locks each market's rules, holds every stake in a vault, records the verdict, pays winners and refunds everyone when the referees can't agree. Every lock, bet and verdict links to Solana Explorer. | [`program/src/lib.rs`](program/src/lib.rs), [`src/lib/server/chain.ts`](src/lib/server/chain.ts), [`src/app/(app)/proof`](src/app/(app)/proof) |
| **Solana: Best DeFi App** | Each market is an on chain escrow. Bets are SPL token transfers into a program owned vault; the program alone pays out pro rata from the pot, and an unclear result forces a full refund. Two tokens: Circle devnet USDC and our FCALL. | [`program/src/lib.rs`](program/src/lib.rs) (`bet`, `settle`, `claim`), [`src/components/market/TradePanel.tsx`](src/components/market/TradePanel.tsx), [`src/app/api/faucet/fcall/route.ts`](src/app/api/faucet/fcall/route.ts) |
| **Solana: Best Agentic App** | AI agents settle markets on chain with no human: they read the named pages, vote on their own, must quote the page word for word, and the referee key signs `settle` with fingerprints of the pages and every AI answer. On Make an AI streams its reasoning and drafts the rules that get locked. | [`src/lib/server/referee.ts`](src/lib/server/referee.ts), [`src/lib/server/ai.ts`](src/lib/server/ai.ts), [`src/lib/server/markets.ts`](src/lib/server/markets.ts), [`src/app/api/rules/chat/route.ts`](src/app/api/rules/chat/route.ts) |
| **Pollar** | Google or email sign in with no wallet, verified on our server. Your Pollar Solana wallet shows on Me. **Add money** sends USDC from your Pollar wallet with `pollar.sendPayment` (your Pollar wallet needs devnet USDC first), and our server credits it only after reading the transaction on chain. **Send money** moves it back. | [`src/components/PollarShell.tsx`](src/components/PollarShell.tsx), [`src/app/login/view.tsx`](src/app/login/view.tsx), [`src/lib/server/pollar.ts`](src/lib/server/pollar.ts), [`src/app/api/auth/pollar/route.ts`](src/app/api/auth/pollar/route.ts), [`src/app/api/money/pollar-in/route.ts`](src/app/api/money/pollar-in/route.ts), [`src/app/api/money/cashout/route.ts`](src/app/api/money/cashout/route.ts) |
| **Firecrawl** | The referees' eyes. At the deadline it reads only the source pages named in the locked rules. Every page copy is saved under its fingerprint so anyone can check the quote. If no page can be read, the market refunds. | [`src/lib/server/referee.ts`](src/lib/server/referee.ts) (`firecrawl`, Firecrawl API v2) |
| **ElevenLabs** | Say your question on Make (Scribe speech to text first; Whisper on Groq if ElevenLabs is down). Press Listen on any verdict to hear the answer, the reason and the quote (ElevenLabs text to speech; the device voice is used only if that call fails). The demo video's voiceover is ElevenLabs too. | [`src/app/api/voice/stt/route.ts`](src/app/api/voice/stt/route.ts), [`src/app/api/voice/tts/route.ts`](src/app/api/voice/tts/route.ts), [`src/components/VoiceButton.tsx`](src/components/VoiceButton.tsx) |
| **Supabase** | Postgres is the only database. Auth keeps an identity record for each Pollar user. Storage keeps every page the referees read and profile photos (resized to 256 px WebP on the server). Realtime pushes each bet and verdict to open screens. | [`src/lib/server/db.ts`](src/lib/server/db.ts), [`src/lib/server/supabase.ts`](src/lib/server/supabase.ts), [`src/lib/client/live.ts`](src/lib/client/live.ts), [`db/`](db) |
| **Ghana local track (hub)** | Built solo in Accra. Ghana questions ship in the app (Accra weather, Black Stars, Bank of Ghana), times are GMT, and Ghana sources (bog.gov.gh, myjoyonline.com, graphic.com.gh) are on the trusted list. | [`src/lib/rules.ts`](src/lib/rules.ts), [`src/lib/server/ai.ts`](src/lib/server/ai.ts) |

### How Pollar is integrated (Pollar track requirement)

**Product idea.** A prediction market for friends where the rules lock before the first bet. Pollar lets anyone join without knowing what a wallet is.

**User flow with Pollar.**
1. Press **Sign in** and pick Google or email. The Pollar modal runs the login (`@pollar/react`, `PollarProvider` in `src/components/PollarShell.tsx`, `usePollar()` in `src/app/login/view.tsx`).
2. The browser sends the Pollar access token to `POST /api/auth/pollar`. Our server verifies it with Pollar's Server API (`src/lib/server/pollar.ts`) using our secret key, never trusting the browser.
3. On first sign in we store the Pollar user id, email, name, Pollar Solana wallet address and Google photo (`src/lib/server/users.ts`), create the user's Fair Call account on devnet and send it 2 USDC (Circle devnet) from the treasury when the treasury holds enough. Then we issue our own httpOnly session cookie.
4. On **Me**, **Add money** sends USDC (Circle devnet) from the Pollar wallet with `pollar.sendPayment({ chain: 'SOLANA', ... })`, and `POST /api/money/pollar-in` credits it only if the chain shows it really went from that Pollar wallet to that user's Fair Call account. **Send money** (`POST /api/money/cashout`) moves it back; we pay the fee.
5. **Add USDC** shows your Fair Call address with a Copy button and a link to Circle's devnet faucet. A cedi and mobile money ramp through Pollar is a roadmap item and is not built yet.

**Why it matters.** No seed words, no browser extension, no SOL for fees: a first time user in Accra signs in with Google and places a bet in under a minute.

---

## How markets settle, and the safety rules

- **Rules locked first.** The rules fingerprint (question, Yes and No meaning, sources, unclear rule, deadline) is written by `create_market` in the same transaction as the house seed bets, so no bet can exist before the rules are on chain.
- **Betting cutoff.** Betting closes 10 minutes before the deadline (short demo markets under 30 minutes close in their last third), so nobody can bet once the answer is known. Enforced in the API and shown on the bet ticket (`bettingClosesAt` in `src/lib/rules.ts`). Bets under 1 are refused.
- **Deadlines use the Solana clock.** The program refuses bets after the deadline and refuses a verdict before it.
- **Price at the deadline.** For a CoinGecko price question the referees get the recorded price nearest the deadline (CoinGecko price history, with Coinbase one minute candles as a second source) and are told to use it, not the live price at the moment they run (`src/lib/server/referee.ts`).
- **Named, trusted sources only.** Markets may only name trusted sources (CoinGecko, CoinMarketCap, Coinbase, Binance, Yahoo Finance, Reuters, AP, BBC, ESPN, official league and government sites; full list in `src/lib/rules.ts`), checked by the API. The referees read only those pages and never search elsewhere. If none can be read, everyone is refunded.
- **Three AI referees with checked quotes.** A vote counts only if its quote is found word for word on the saved page. Two counted votes must agree (`tally` in `src/lib/server/referee.ts`), otherwise it refunds.
- **Prompt attack guard fails closed.** Every page is checked for instructions aimed at the referees. If the check flags a page or cannot run, that page is not used.
- **A verdict is final.** If a decide call is retried after the program already holds a verdict, the app saves the outcome from the chain and never runs a new verdict.
- **Safe money math.** Pools use checked adds, payouts are computed in 128 bit numbers, nobody can claim twice, and if nobody backed the winning side the program turns the result into a refund, so it never divides by zero.
- **Evidence on chain.** The outcome, the agreement count, a fingerprint of the pages read and a fingerprint of all three referee answers are stored in the market account, plus a readable memo transaction.

**What is not on chain yet (stated honestly):** the cutoff and minimum bet are enforced by our server, not the program; the price is read by the referees, not checked inside the program; there is no challenge window or automatic timeout refund yet; and the house seed is not reclaimed after settlement. These are in the roadmap.

---

## Proof it works: tests

```bash
npm run typecheck                                   # TypeScript, whole app
npm run program:build                               # Rust program compiles for Solana
node --experimental-strip-types scripts/rules-test.mjs   # source list, cutoff, minimum bet
FC_DEV_LOGIN=1 npm run dev &                        # local only; this test login is off on Vercel
BASE=http://localhost:3000 npm run test:e2e         # full flow against the real program and referees
TREASURY=<treasury keypair> MINT_KEYPAIR=<mint keypair> npm run test:program   # attack tests on a local validator
```

- `program/tests/program.test.mjs` runs 38 checks straight against the Rust program: deadlines in the past or more than a year away, the same market twice, bad sides and zero bets, betting from someone else's token account or into a fake vault, bets after the deadline, settles by a stranger, before the deadline, twice or with a bad outcome, claims before the verdict or with someone else's position, losers and double claims, exact payouts, an empty vault after paying out, a winning side nobody backed turning into a refund, and refunds paying back exactly the stake.
- `scripts/e2e.mjs` runs the whole product against the real program and real referees, for one USDC market and one FCALL market: writes from another site are refused; the rules fingerprint on chain matches the database; bets land in the vault and the pools add up; an untrusted source, a bet under the minimum and a bet inside the cutoff are refused; late bets and early verdicts are refused; three referees settle a live CoinGecko question using the deadline price page; a second decide keeps the saved verdict; the winner collects more than they put in; double collects and loser collects are refused.

---

## Challenges we faced

Each item below happened during this build. The commit or audit that shows it is named in brackets.

1. **Price markets read the price at the wrong time.** Problem: a Bitcoin market was judged on the live price at the moment someone pressed decide, not the price at the deadline. Why it mattered: the answer could change with when the referees ran. Fix: the referees now get the recorded price nearest the deadline from CoinGecko price history, with Coinbase one minute candles as a second source (audit B1, commit `fd54fab`, `src/lib/server/referee.ts`).
2. **A retried decide could save a different answer.** Problem: if a run settled on chain and then the database write failed, the next run gathered fresh evidence and could write a new answer that did not match what the program paid out. Why it mattered: the app and the chain could disagree. Fix: a retry now reads the outcome from the program and never runs a new verdict (audit B3, commit `fd54fab`, `decide` in `src/lib/server/markets.ts`).
3. **The referees could search the open web.** Problem: if no named source could be read, the referee fell back to a web search, and those pages were never part of the locked rules. Why it mattered: it broke the promise that the rules are locked. Fix: the search fallback is gone; if no named page can be read, everyone is refunded (audit B4, commits `fd54fab` and `db4efac`).
4. **A market could name any web page as its source.** Problem: a creator could point at a page they control and edit it after the deadline. Why it mattered: the result could be faked. Fix: sources must come from a trusted list, checked by the API (audit B5, commit `fd54fab`, `src/lib/rules.ts`).
5. **The prompt attack guard failed open.** Problem: if the check on a page errored, the page was used anyway. Why it mattered: a page with hidden orders for the referees could slip through when the guard was down. Fix: the guard now fails closed, so an unchecked page is not used (audit B9, commit `fd54fab`, `looksLikeInjection` in `src/lib/server/ai.ts`).
6. **The minimum bet was missing from the shared trade code.** Problem: the smallest bet of 1 was not checked in the trade path itself. Why it mattered: tiny bets could reach the program. Fix: `trade` in `src/lib/server/markets.ts` refuses bets under 1, and the end to end test checks it (commit `fd54fab`). The program itself does not check it yet (see Roadmap).
7. **Last second bets.** Problem: betting stayed open until the exact second the answer was observed. Why it mattered: in a pool market a bet on a near certain answer is free money. Fix: betting now closes 10 minutes before the deadline, or in the last third for short demo markets (audit B7, commit `fd54fab`, `bettingClosesAt` in `src/lib/rules.ts`).
8. **Circle devnet USDC is scarce.** Problem: we cannot mint Circle's USDC, and Circle's faucet gives 20 USDC every 2 hours per address ([faucet.circle.com](https://faucet.circle.com)). Why it mattered: welcome grants, house seeds and tests all draw from one treasury balance. Fix: small amounts (2 USDC welcome, 1 per side seed, 1 minimum bet), markets open without a seed when the treasury is low, the welcome pauses instead of failing, and our own FCALL token with its own rate limited faucet covers free play (commits `1c887c0`, `dd214d2`, `db9789d`).
9. **Pollar limits.** Problem: Pollar cannot yet sign calls into a custom Solana program, and its test ramp delivers only to a signed in user's own Pollar wallet, so it cannot fund our treasury. Why it mattered: users could not sign bets with their Pollar wallet, and the treasury needed another source of test USDC. Fix: each user gets a server held Fair Call account that signs bets for them (custodial, devnet only, stated in Keys and custody), Pollar handles sign in and moving USDC between the Pollar wallet and the Fair Call account, and Add USDC points to Circle's faucet (commit `1c887c0`, `src/app/(app)/me/view.tsx`).
10. **Vercel does not deploy on git push.** Problem: pushing to GitHub does not update the live app. Why it mattered: a fix could be in the repo but not live. Fix: every release is deployed with `npx vercel deploy --prod --yes` and then checked live (`docs/BIBLE.md`, Deploy web).
11. **Our build machine could not reach Postgres.** Problem: migrations could not run from the build machine. Fix: migrations ship inside the build and an operator applies them with a token protected route that answers 404 without the token (commit `cdf463b`, `src/app/api/admin/migrate/route.ts`).
12. **Switching off pm-AMM.** Problem: the first version traded through the pm-AMM program, so the vault, verdict and refund logic was not ours. Fix: on 28 November we wrote and deployed our own Fair Call program with 38 attack tests (commits `035f70d`, `a06e691`).

---

## Roadmap

None of the items below is built yet. They are next steps. What the app already enforces today, in our server: the betting cutoff before the deadline, the minimum bet of 1, and the price at the deadline for price markets (see How markets settle).

- **Next, not built yet (needs a program upgrade):** settle price markets from a Pyth or Switchboard price at the deadline inside the program; enforce the betting cutoff and minimum bet in the program; a challenge window before payouts; an automatic refund if no verdict arrives in time; reclaim the house seed after settlement.
- **Before real money, not built yet:** users sign with their own wallet (Mobile Wallet Adapter, or Pollar once it can sign program calls), and several referee keys instead of one.
- **Solana Perps and Prediction Markets hackathon (1 to 5 December), not built yet:** invite links for markets between friends, and a market making agent.
- **Ghana first:** Ghana questions and sources already ship (Accra weather, Black Stars, Bank of Ghana). Not built yet: cedi rate markets and mobile money in and out through Pollar's ramp.

---

## Tech stack

| Layer | What we use |
|---|---|
| Blockchain | Solana devnet, Anchor 1.2 (Rust), `@solana/web3.js`, `@solana/spl-token`, Metaplex token metadata |
| App | Next.js 15, React 19, TypeScript, Tailwind CSS, Vercel |
| Data | Supabase (Postgres, Auth, Storage, Realtime) |
| Sign in and wallet | Pollar (`@pollar/core`, `@pollar/react`) |
| AI | Groq (three referee models, the rule writer, the prompt attack guard), Firecrawl (page reading), ElevenLabs (voice) |

## Built before vs during the hackathon

- **Before 27 November:** idea research only. No code.
- **During (27 to 29 November):** everything in this repo: the app, the server, the referee pipeline, the Solana program, the design and the docs.
- **Changed during the hack:** the first version traded through the pm-AMM program. On 28 November it was replaced by our own Fair Call program so the market, vault, verdict and refund logic is ours.
- **Inspirations (ideas, not code):** Polymarket and Kalshi for the market layout; Jupiter and Drift for the bet ticket; NEAR's AI judges shortlist and ETHGlobal's DIVE for multi referee settlement.

---

## Run it yourself

You do not need this to judge: the live app is the same code. Needs Node 20+, the Solana CLI (Agave 4.x) and Rust, plus your own keys for Pollar, Groq, Firecrawl, ElevenLabs and Supabase (all have free tiers).

```bash
npm install
cp .env.example .env.local        # fill in the values, names below
npm run migrate                   # creates the tables
npm run program:build             # builds program/target/deploy/fair_call.so
solana-test-validator --reset &   # or use devnet
solana program deploy program/target/deploy/fair_call.so --program-id <your program keypair>
npm run dev
```

Environment variable names (never commit values): `DATABASE_URL`, `SESSION_SECRET`, `SEAT_ENC_KEY`, `TREASURY_SECRET`, `REFEREE_SECRET`, `PUSD_MINT` (Circle devnet USDC), `NEXT_PUBLIC_PUSD_MINT`, `FCALL_MINT` (optional), `SOLANA_CLUSTER`, `NEXT_PUBLIC_SOLANA_CLUSTER`, `SOLANA_RPC_URL`, `FAIRCALL_PROGRAM_ID` (optional), `POLLAR_SECRET_KEY`, `NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY`, `FIRECRAWL_API_KEY`, `GROQ_API_KEY`, `ELEVENLABS_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

**On Vercel:** migrations ship inside the build (`scripts/gen-migrations.mjs`) and an operator applies them with `POST /api/admin/migrate` and the `x-admin-token` header (`FC_ADMIN_TOKEN`, 32+ characters, compared in constant time). Without that token the route answers 404. We remove the token from Vercel once testing is done.

---

## On chain addresses

All on Solana devnet.

| What | Address |
|---|---|
| Fair Call program | [`9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo`](https://explorer.solana.com/address/9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo?cluster=devnet) |
| Treasury (pays fees, funds welcome grants and seeds, FCALL mint authority) | [`GLZhSjzZAEkvbi6vYY5bergZjQK25NPmAv86N44KP9gT`](https://explorer.solana.com/address/GLZhSjzZAEkvbi6vYY5bergZjQK25NPmAv86N44KP9gT?cluster=devnet) |
| USDC (Circle devnet) mint | [`4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`](https://explorer.solana.com/address/4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU?cluster=devnet) |
| FCALL (Fair Call token) mint | [`8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53`](https://explorer.solana.com/address/8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53?cluster=devnet) |

Each settled market links to its own program account on Explorer (Verdict saved in our program).

---

## Licence and legal

Code: [MIT](LICENSE). Using the hosted app: [Terms](https://faircall-app.vercel.app/terms), [Privacy](https://faircall-app.vercel.app/privacy) and the [test token notice](https://faircall-app.vercel.app/disclaimer). USDC (Circle devnet) and FCALL live on devnet and have no cash value. All three pages are linked in the site footer.
