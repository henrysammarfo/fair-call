# Fair Call

**Bet on anything with friends. The rules are locked before the first bet, and three AI referees settle it with quotes you can check. If they can't agree, everyone gets their money back.**

Practice money only, on Solana devnet. Built for the Dev3pack Global Hackathon, 27 to 29 November 2026, by Henry Sam Marfo, a student in Accra.

**Live app:** https://faircall-app.vercel.app
**Our Solana program (devnet):** [`9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo`](https://explorer.solana.com/address/9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo?cluster=devnet)
**Demo video (under 3 minutes):** _link added at submit_

---

## The 60-second judge path

No install, no wallet, no seed words.

1. **Open** https://faircall-app.vercel.app. The home page shows live markets and a ticker of real bets.
2. **Open a settled market** with the **See a settled market** button. You'll see:
   - the answer;
   - how each of the three referees voted;
   - the exact sentence each one quoted, marked **Found on page** only if it really is on the page.
3. **Press Listen.** ElevenLabs reads the verdict out loud: the answer, why, and the quote it rests on.
4. **Press Receipt on Solana** or **Verdict saved in our program.** Explorer opens our program's account for that market. It holds:
   - the rules fingerprint, locked before any bet;
   - the outcome and how many referees agreed;
   - fingerprints of the source pages and of every referee's full answer.
5. **Open a refunded market** (filter **Settled**, look for **Refunded**). The sources did not settle it, so nobody won and every stake went back, paid by the program from the market vault.
6. **Try it.** Press **Open the app** and sign in with Google or email through Pollar. You get 100 practice dollars. Pick a market and place a bet: it is a real devnet transaction, and we pay the fees.
7. **Proof** (bottom tab) lists every verdict with its on-chain receipts.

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
| **Pollar** | The front door. Google or email sign in with no wallet. We verify the Pollar token on our server and then issue our own secure cookie session. **Add money** sends from your Pollar wallet. **See a quote** shows a bank or mobile money ramp quote in test mode. |
| **Firecrawl** | The referees' eyes. It reads the exact source pages named in the locked rules at verdict time, and searches only if none of those can be read. |
| **ElevenLabs** | Speak your question instead of typing it (speech to text). Hear the verdict: the answer, the reason and the quote it rests on (text to speech). That helps on a phone, on the move, or for anyone who reads English slowly. |
| **Supabase** | Postgres is the app's database: users, sessions, markets, bets and verdicts, all server side. Auth keeps an identity record for each Pollar user. Storage keeps a copy of every page the referees read, under its fingerprint, so anyone can check the exact text later. Realtime pushes each bet and verdict to open screens instantly. |
| **Groq** | Runs the three referee models (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`) and a prompt-attack guard that flags pages trying to give the referees orders. |

---

## How it works

```
 Ask ──► AI drafts rules ──► you lock them ──► create_market (rules fingerprint on chain, vault opened, house seeds 50/50)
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
| `bet(side, amount)` | the user's account key, treasury pays | Moves practice dollars into the vault and records the stake in a position account. Refused after the deadline. |
| `settle(outcome, agree, evidence_hash, votes_hash)` | referee key only | After the deadline: records Yes, No or refund, the number of referees that agreed, and the two fingerprints. If nobody backed the winning side it turns into a refund on its own. |
| `claim()` | the user's account key | Pays a winner `stake × pot ÷ winning side` from the vault, or returns the full stake on a refund. Can't be claimed twice. |

Events: `MarketOpened`, `BetPlaced`, `Verdict`, `Claimed`.

### Keys and custody (honest version)

- Each user gets a Solana account key ("Seat") made on our server, encrypted with AES-256-GCM, and stored in the database. The server signs bets and claims for the user, so nobody has to manage a wallet. That is custodial, which is fine for practice money on devnet, and it is the first thing that changes before real money (see Roadmap).
- Pollar handles identity and the user's own Pollar wallet. Pollar cannot sign calls into a custom Solana program, which is why the Seat exists.
- The referee key is the only key that can settle a market. The treasury pays fees and is the practice-dollar mint authority.

---

## Built before vs during the hackathon

- **Before 27 Nov:** the idea research (`IDEA-SOLANA.md`: the lawsuits, past winners, the sponsor docs) and nothing else. No code.
- **During (27 to 29 Nov):** everything in this repo. That covers the app, the server, the referee pipeline, the Solana program, the design and the docs.
- **Changed during the hack:** the first version traded through the pm-AMM program. It was replaced by our own Fair Call program on 28 Nov so that the market, vault and verdict logic is ours, and so refunds could be paid on chain.
- **Inspirations (ideas, not code):** Polymarket and Kalshi for the market layout; Jupiter and Drift for the bet ticket; NEAR's "AI judges" shortlist and ETHGlobal's DIVE for multi-referee settlement; Dev3pack May 2026 winners for "hide the chain".

---

## Run it yourself

Needs Node 20+, the Solana CLI (Agave 4.x) and Rust.

```bash
npm install
cp .env.example .env.local        # fill in the values, see below
npm run migrate                   # creates the tables (or POST /api/admin/migrate on a deploy, see below)
npm run program:build             # builds program/target/deploy/fair_call.so
solana-test-validator --reset &   # or use devnet
solana program deploy program/target/deploy/fair_call.so --program-id <your program keypair>
npm run dev
```

Environment (names only): `DATABASE_URL`, `SESSION_SECRET`, `SEAT_ENC_KEY`, `TREASURY_SECRET`, `REFEREE_SECRET`, `PUSD_MINT`, `NEXT_PUBLIC_PUSD_MINT`, `SOLANA_CLUSTER`, `NEXT_PUBLIC_SOLANA_CLUSTER`, `SOLANA_RPC_URL`, `FAIRCALL_PROGRAM_ID` (optional), `POLLAR_SECRET_KEY`, `NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY`, `FIRECRAWL_API_KEY`, `GROQ_API_KEY`, `ELEVENLABS_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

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

## Licence

MIT

### Running it on Vercel with Supabase

The live app runs on Vercel with Supabase Postgres (session pooler) as its only database. Migrations ship inside the build (`scripts/gen-migrations.mjs`) and an operator applies them with `POST /api/admin/migrate` and the `x-admin-token` header (`FC_ADMIN_TOKEN`, 32+ characters, compared in constant time). Without that token the route answers 404. The same token lets `scripts/seed.mjs` and `scripts/e2e.mjs` sign in test players on a deploy; we remove it from Vercel once testing is done, which turns the test login off.
