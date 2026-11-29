# Fair Call

**Bet on anything with friends. The rules are locked before the first bet, and three AI referees settle it with quotes you can check. If they can't agree, everyone gets their money back.**

Every market picks its token when it is made: **USDC (Circle devnet)**, Circle's official devnet USDC, or **FCALL**, our own Fair Call token. Both live on Solana devnet and have no cash value. Built for the Dev3pack Global Hackathon, 27 to 29 November 2026, by Henry Sam Marfo, a student in Accra.

**Live app:** https://faircall-app.vercel.app
**Our Solana program (devnet):** [`9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo`](https://explorer.solana.com/address/9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo?cluster=devnet)
**USDC (Circle devnet) mint:** [`4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`](https://explorer.solana.com/address/4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU?cluster=devnet) (Circle's official devnet USDC, free from [faucet.circle.com](https://faucet.circle.com))  
**FCALL (Fair Call token) mint:** [`8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53`](https://explorer.solana.com/address/8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53?cluster=devnet) (our own SPL token, 6 decimals, Metaplex name "Fair Call", symbol FCALL, [logo](https://faircall-app.vercel.app/tokens/fcall.png), [metadata](https://faircall-app.vercel.app/tokens/fcall.json))
**Demo video (1:36, with voiceover):** https://faircall-app.vercel.app/demo/fair-call-demo.mp4 (also attached to the [v1.0-dev3pack release](https://github.com/henrysammarfo/fair-call/releases/tag/v1.0-dev3pack))
**Source code:** https://github.com/henrysammarfo/fair-call (MIT)

---

## The 60-second judge path

No install, no wallet, no seed words. Every page works on a phone and in light or dark (Me → Look).

1. **Open** https://faircall-app.vercel.app. The home page shows live markets, prices and the latest verdicts, all read from the database.
2. **See a settled market.** Press **Markets**, pick the **Settled** tab and open any market. You'll see:
   - the answer and the locked rules it was judged by;
   - how each of the three referees voted;
   - the exact sentence each one quoted, marked **Found on page** only if it really is on the saved page.
3. **Press Listen.** ElevenLabs reads the verdict out loud: the answer, why, and the quote it rests on.
4. **Press Verdict saved in our program** (or the Solana receipt link). Explorer opens our program's account for that market. It holds:
   - the rules fingerprint, locked before any bet;
   - the outcome and how many referees agreed;
   - fingerprints of the source pages and of every referee's full answer.
5. **Open a refunded market** (Settled tab, look for **Refunded**). The sources did not settle it, so nobody won and every stake went back, paid by the program from the market vault.
6. **Make a market.** Sign in with Google or email through Pollar (you get 2 USDC (Circle devnet); press **Get** on Me for 100 free FCALL), then open **Make**. Type a yes or no question, or press the mic and say it (ElevenLabs speech to text). The referee answers live, streamed word by word, then hands you an approval card with the rules: Yes means, No means, If unclear, sources and deadline. **Edit**, **Cancel**, or **Approve and lock**. Pick **Bet with: USDC or FCALL** on the card. Approving writes the rules fingerprint to our Solana program and opens the market; the card shows the fingerprint and a link to the devnet transaction.
7. **Bet.** Pick a market and tap Yes or No: it is a real devnet transaction, and we pay the fees. **My bets** shows your stakes; **Proof** lists every verdict with its on-chain receipts.

---

## Why this exists

Prediction markets live or die on one question: who decides what happened?

- In July 2026, Polymarket traders sued, saying a market's rules were changed after bets were placed. [GamingToday](https://www.gamingtoday.com/news/lawsuit-against-polymarket-alleges-market-rules-were-changed-after-bets-were-placed/)
- Bloomberg found nine wallets hold about half of the votes that settle Polymarket disputes. [Moneycontrol / Bloomberg](https://www.moneycontrol.com/news/business/nine-anonymous-cryptocurrency-whales-dominate-polymarket-disputes-worth-billions-13931793.html)
- On Kalshi, staff are the final judge.

Fair Call answers it differently:

1. **Rules first.** When you ask a question, an AI drafts plain rules: what counts as Yes, what counts as No, which pages decide it, and what happens if it's unclear. You edit them and lock them. Their fingerprint goes into our Solana program **before anyone can bet**, so nobody can change them later.
2. **Three referees, with proof.** After the deadline, Firecrawl reads the named source pages. Three different AI models answer on their own. A vote only counts if its quote is found word for word on the page, and two counted votes must agree.
3. **Unclear means refund.** If the referees can't agree with checked quotes, nobody wins. The program returns every stake.
4. **Every verdict is a receipt.** The outcome, the agreement count and fingerprints of the evidence and the AI answers are stored in the program account, plus a readable memo transaction.

---

## What each partner does (the job, not the logo)

| Partner | Its job in Fair Call |
|---|---|
| **Solana** | Our own Rust program holds the money and the truth. It locks each market's rules fingerprint, keeps every stake in a vault owned by the market, stores the referee verdict with fingerprints of the AI outputs, and pays winners or refunds everyone. The treasury pays every fee, so users never need SOL. |
| **Pollar** | The front door. Google or email sign in with no wallet. We verify the Pollar token on our server and then issue our own secure cookie session. A Google profile photo becomes your default picture (change it on Me). On **Me**, **Add money** moves dollars in from your Pollar wallet, **Send money** moves them back out, and **Add USDC** shows your Fair Call address to paste into Circle's devnet faucet. |
| **Firecrawl** | The referees' eyes. It reads only the source pages named in the locked rules at verdict time. If none can be read there is no evidence and the market refunds; it never searches other pages. |
| **ElevenLabs** | Speak your question into the Make chat instead of typing it (speech to text, Scribe). Hear the verdict: the answer, the reason and the quote it rests on (text to speech). That helps on a phone, on the move, or for anyone who reads English slowly. |
| **Supabase** | Postgres is the app's database: users, sessions, markets, bets and verdicts, all server side. Storage also holds profile photos (cropped to 256 px WebP on our server). Auth keeps an identity record for each Pollar user. Storage keeps a copy of every page the referees read, under its fingerprint, so anyone can check the exact text later. Realtime pushes each bet and verdict to open screens instantly. |
| **Groq** | Runs the three referee models (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`), the rule writer and its live streamed note on the Make page (`/api/rules/chat`, server-sent events), and a prompt-attack guard that refuses questions or pages trying to give the referees orders. |

## How Pollar is integrated

**Product idea.** Fair Call is a prediction market for friends where the rules lock before the first bet and three AI referees settle it with quotes you can check. Pollar is what lets anyone join without knowing what a wallet is.

**User flow with Pollar.**
1. Press **Sign in** and pick Google or email. The Pollar modal runs the login (`@pollar/react`, `PollarProvider` in `src/components/PollarShell.tsx`, `usePollar()` in `src/app/login/view.tsx`).
2. The browser sends the Pollar access token to `POST /api/auth/pollar`. Our server verifies it with Pollar's Server API (`POST https://server.api.pollar.xyz/v3/tokens/verify`, `src/lib/server/pollar.ts`) using our secret key, never trusting the client.
3. On first sign in we store the Pollar user id, email, name, Pollar Solana wallet address and Google photo (`src/lib/server/users.ts`), create the user's Fair Call account on Solana devnet and fund it with 2 USDC (Circle devnet) from the treasury. Then we issue our own httpOnly session cookie.
4. On **Me** the user sees their Pollar Solana wallet. **Add money** sends USDC (Circle devnet) from the Pollar wallet with the Pollar SDK (`pollar.sendPayment({ chain: 'SOLANA', ... })`), and `POST /api/money/pollar-in` reads that transaction from the chain and credits it only if it really went from that Pollar wallet to that user's Fair Call account. **Send money** (`POST /api/money/cashout`) moves it back to the Pollar wallet; we pay the fee.
5. **Add USDC** shows the user's Fair Call address with a Copy button and a link to Circle's devnet faucet (the Pollar dashboard has no sandbox ramp for our app yet). Pollar's ramp (`pollar.openRampModal()`) is the path to Ghana cedis and mobile money for a real money version.

**Why it matters.** No seed words, no browser extension, no SOL for fees: a first time user in Accra signs in with Google and places a bet in under a minute. Solana is enabled for the app in the Pollar dashboard.

---

## Two tokens: USDC (Circle devnet) and FCALL

- **Each market has one token, chosen on the approval card and stored per market** (`markets.mint`, and in the program's market account). Bets, the vault, payouts and refunds all use that token, so old markets keep settling in theirs. The program already escrows any SPL mint, so no program change was needed.
- **USDC (Circle devnet)**: Circle's real devnet USDC. We cannot mint it, so the treasury hands out what it holds (funded from Circle's faucet): 2 USDC for a new user and a 1 USDC house seed on each side of a new USDC market. When the treasury runs low, the app points people to **Add USDC** (Circle's faucet, with their address to copy).
- **FCALL ("Fair Call")**: our own token, 6 decimals, treasury is mint authority, named on chain with Metaplex metadata and a logo. The **FCALL faucet** on Me gives 100 FCALL once every 24 hours per account and per wallet, and at most 5 claims an hour from one IP (hashed). The limits are enforced on the server in Postgres (`fcall_faucet`, `src/app/api/faucet/fcall/route.ts`), not in the browser. FCALL markets get a 10 FCALL house seed on each side.
- **Me** shows both balances with their icons.

## How markets settle

- **Pool market, no fees.** Every bet goes into the market's vault. Winners split the whole pot in proportion to their stake (`stake × pot ÷ winning side`). Fair Call takes nothing.
- **House seed.** A new market opens with a small house stake on each side (1 USDC, or 10 FCALL) so the odds start at 50/50. Today that seed is not reclaimed (see roadmap).
- **Betting cutoff.** Betting closes 10 minutes before the deadline (short demo markets under 30 minutes close in their last third), so nobody can bet once the answer is known. Enforced in the API and shown on the bet ticket. Bets under 1 are refused by the API.
- **Price at the deadline.** For a CoinGecko price question the referees get the recorded price nearest the deadline time stamp (CoinGecko price history, with Coinbase one minute candles as a second source) and are told to use it, not the live price at the moment they run.
- **Named sources only.** Markets may only name trusted sources (CoinGecko, CoinMarketCap, Coinbase, Binance, Yahoo Finance, Reuters, AP, BBC, ESPN, official league and government sites; full list in `src/lib/rules.ts`), checked by the API. The referees read only those pages. If none can be read, nobody wins and everyone is refunded.
- **Three AI referees with checked quotes.** A vote counts only if its quote is found word for word on the page; two counted votes must agree, otherwise it refunds.
- **Prompt attack guard fails closed.** Every page is checked for instructions aimed at the referees. If the check flags a page or cannot run, that page is not used.
- **A verdict is final.** If a decide call is retried after the program already holds a verdict, the app saves the outcome from the chain and never runs a new verdict.

Tests: `node --experimental-strip-types scripts/rules-test.mjs` (source list, cutoff, minimum bet) and `npm run test:e2e`, which covers a refused untrusted source, a refused bet under the minimum, a refused bet inside the cutoff, the deadline price page in the verdict, and a second decide keeping the saved verdict, for one USDC market and one FCALL market.

**Roadmap (needs a program upgrade, not done tonight):** settle price markets from a Pyth or Switchboard price at the deadline inside the program; enforce the betting cutoff and minimum bet in the program; a challenge window before payouts; an automatic refund if no verdict arrives in time; and reclaiming the house seed after settlement.

---

## How it works

```
 Ask (type or speak) ──► referee streams a note + drafts rules ──► you approve ──► create_market (rules fingerprint on chain, vault opened, house seeds 50/50)
                                                     │
 People bet ───────────────────────────────────────► bet (stake moves into the market vault; odds = share of the pot)
                                                     │
 Deadline passes ──► Firecrawl reads the named pages ──► 3 referees vote, quotes checked word for word
                                                     │
                     2 agree ──► settle(Yes/No, agree, evidence hash, answers hash) ──► winners claim their share of the pot
                     no agreement ──► settle(refund) ──► program returns every stake
```

### The program (`program/src/lib.rs`, Anchor 1.2)

| Instruction | Who signs | What it does |
|---|---|---|
| `create_market(id, rule_hash, deadline)` | referee key, treasury pays | Creates the market account with the rules fingerprint and deadline, plus a token vault owned by the market. |
| `bet(side, amount)` | the user's account key, treasury pays | Moves the market's token (USDC or FCALL) into the vault and records the stake in a position account. Refused after the deadline. |
| `settle(outcome, agree, evidence_hash, votes_hash)` | referee key only | After the deadline: records Yes, No or refund, the number of referees that agreed, and the two fingerprints. If nobody backed the winning side it turns into a refund on its own. |
| `claim()` | the user's account key | Pays a winner `stake × pot ÷ winning side` from the vault, or returns the full stake on a refund. Can't be claimed twice. |

Events: `MarketOpened`, `BetPlaced`, `Verdict`, `Claimed`.

### Keys and custody (honest version)

- Each user gets a Solana account key ("Seat") made on our server, encrypted with AES-256-GCM, and stored in the database. The server signs bets and claims for the user, so nobody has to manage a wallet. That is custodial, which is fine for devnet test tokens, and it is the first thing that changes before real money (see Roadmap).
- Pollar handles identity and the user's own Pollar wallet. Pollar cannot sign calls into a custom Solana program, which is why the Seat exists.
- The referee key is the only key that can settle a market. The treasury pays fees, holds the Circle devnet USDC used for welcome grants and house seeds, and is the mint authority of FCALL.

---

## Built before vs during the hackathon

- **Before 27 Nov:** the idea research (`IDEA-SOLANA.md`: the lawsuits, past winners, the sponsor docs) and nothing else. No code.
- **During (27 to 29 Nov):** everything in this repo. That covers the app, the server, the referee pipeline, the Solana program, the design and the docs.
- **Changed during the hack:** the first version traded through the pm-AMM program. It was replaced by our own Fair Call program on 28 Nov so that the market, vault and verdict logic is ours, and so refunds could be paid on chain.
- **Inspirations (ideas, not code):** Polymarket and Kalshi for the market layout; Jupiter and Drift for the bet ticket; NEAR's "AI judges" shortlist and ETHGlobal's DIVE for multi-referee settlement; Dev3pack May 2026 winners for "hide the chain".

---

## Run it yourself

Needs Node 20+, the Solana CLI (Agave 4.x) and Rust. You need your own keys for Pollar, Groq, Firecrawl, ElevenLabs and Supabase (all have free tiers). To judge the product you do not need any of this: the live app above is the same code.

```bash
npm install
cp .env.example .env.local        # fill in the values, see below
npm run migrate                   # creates the tables (or POST /api/admin/migrate on a deploy, see below)
npm run program:build             # builds program/target/deploy/fair_call.so
solana-test-validator --reset &   # or use devnet
solana program deploy program/target/deploy/fair_call.so --program-id <your program keypair>
npm run dev
```

Environment (names only): `DATABASE_URL`, `SESSION_SECRET`, `SEAT_ENC_KEY`, `TREASURY_SECRET`, `REFEREE_SECRET`, `PUSD_MINT` (Circle devnet USDC), `NEXT_PUBLIC_PUSD_MINT`, `FCALL_MINT` (optional, defaults to our FCALL mint), `SOLANA_CLUSTER`, `NEXT_PUBLIC_SOLANA_CLUSTER`, `SOLANA_RPC_URL`, `FAIRCALL_PROGRAM_ID` (optional), `POLLAR_SECRET_KEY`, `NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY`, `FIRECRAWL_API_KEY`, `GROQ_API_KEY`, `ELEVENLABS_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

### Tests

```bash
npm run typecheck                                   # TypeScript, whole app
npm run program:build                               # Rust program compiles for Solana
FC_DEV_LOGIN=1 npm run dev &                        # local only; this test login is off on Vercel
BASE=http://localhost:3000 npm run test:e2e         # full flow, about 6 minutes
TREASURY=<treasury keypair> MINT_KEYPAIR=<mint keypair> npm run test:program   # 38 attack tests on a local validator
```

`program/tests/program.test.mjs` runs 38 checks straight against the Rust program on a local validator: deadlines in the past or more than a year away, the same market twice, bad sides and zero bets, betting from someone else's token account or into a fake vault, bets after the deadline, settles by a stranger, before the deadline, twice or with a bad outcome, claims before the verdict, with someone else's position or into someone else's account, losers and double claims, exact payouts, an empty vault after paying out, a winning side nobody backed turning into a refund, and refunds paying back exactly the stake. All 38 pass.

`scripts/e2e.mjs` checks, against the real program and real referees:

- writes from another site are refused;
- the rules fingerprint on chain matches the database;
- bets land in the vault and the pools add up;
- selling and late bets are refused, and so is an early verdict;
- three referees settle a live CoinGecko question;
- the answers fingerprint is stored on chain;
- the winner collects more than they put in;
- double collects and loser collects are refused.

---

## Roadmap

- **Before real money:**
  - users sign with their own wallet (Mobile Wallet Adapter or Pollar once it can sign program calls);
  - a challenge window before payouts;
  - several referee keys instead of one.
- **Solana Perps and Prediction Markets hackathon (1 to 5 Dec):** markets between friends with invite links, and a market-making agent.
- **Ghana first:** local questions (cedi rate, Bank of Ghana, Black Stars, Accra weather) with official sources, mobile money ramps through Pollar.

## Licence and legal

Code: [MIT](LICENSE). Using the hosted app: [Terms](https://faircall-app.vercel.app/terms), [Privacy](https://faircall-app.vercel.app/privacy) and the [test USDC notice](https://faircall-app.vercel.app/disclaimer) (USDC (Circle devnet) and FCALL on devnet, no cash value, not gambling). All three are linked in the site footer.

### Running it on Vercel with Supabase

The live app runs on Vercel with Supabase Postgres (session pooler) as its only database. Migrations ship inside the build (`scripts/gen-migrations.mjs`) and an operator applies them with `POST /api/admin/migrate` and the `x-admin-token` header (`FC_ADMIN_TOKEN`, 32+ characters, compared in constant time). Without that token the route answers 404. The same token lets `scripts/seed.mjs` and `scripts/e2e.mjs` sign in test players on a deploy; we remove it from Vercel once testing is done, which turns the test login off.
