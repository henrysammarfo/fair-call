# Fair Call architecture

A map of every part of Fair Call and the file that does each job. For the short version, read the [README](../README.md).

## The big picture

```mermaid
flowchart LR
    U["Browser or phone"] --> N["Next.js app on Vercel"]
    N --> S["Supabase<br/>Postgres, Auth, Storage, Realtime"]
    N --> P["Fair Call program<br/>Solana devnet"]
    N --> A["AI and data partners<br/>Groq, Firecrawl, ElevenLabs, Pollar"]
    S -->|"live updates"| U
```

The browser only talks to our own server and to Pollar's sign in modal. All secret keys (treasury, referee, database, partner API keys) live on the server and are never sent to the browser.

## Parts and files

| Part | Job | Files |
|---|---|---|
| Pages | Home, Markets, Make, My bets, Proof, Me, How it works, About, legal pages | `src/app/page.tsx`, `src/app/(app)/markets`, `src/app/(app)/make`, `src/app/(app)/bets`, `src/app/(app)/proof`, `src/app/(app)/me`, `src/app/how-it-works`, `src/app/about`, `src/app/terms`, `src/app/privacy`, `src/app/disclaimer` |
| Bet ticket and verdict view | Shows odds, the "To win" estimate with the program's own formula, and the three referee votes with their quotes | `src/components/market/TradePanel.tsx`, `src/components/market/VerdictView.tsx`, `src/components/market/RuleCardView.tsx` |
| Sign in | Pollar modal in the browser, token verified on our server, our own httpOnly session cookie | `src/components/PollarShell.tsx`, `src/app/login/view.tsx`, `src/app/api/auth/pollar/route.ts`, `src/lib/server/pollar.ts`, `src/lib/server/session.ts` |
| Users and accounts | Stores the user, makes their Solana account key (encrypted with AES-256-GCM), sends the 2 USDC welcome when the treasury holds enough | `src/lib/server/users.ts`, `src/lib/server/crypto.ts` |
| Rule writer | Streams the AI note word by word and drafts the rules card on Make | `src/app/api/rules/chat/route.ts`, `src/app/api/rules/draft/route.ts`, `src/lib/server/ai.ts` |
| Trusted sources, cutoff, minimum bet | The allow list of sources, when betting closes, the smallest bet | `src/lib/rules.ts` |
| Markets | Create (lock rules on chain), trade, decide (run the referees), collect | `src/lib/server/markets.ts`, `src/app/api/markets/route.ts`, `src/app/api/markets/[slug]/trade`, `src/app/api/markets/[slug]/decide`, `src/app/api/markets/[slug]/collect` |
| Referees | Reads the named pages with Firecrawl, adds the price at the deadline, asks three models, checks quotes, counts votes | `src/lib/server/referee.ts`, `src/lib/server/ai.ts` |
| Chain | Builds and sends program instructions, token transfers, FCALL minting | `src/lib/server/chain.ts` |
| Money | Pollar wallet in and out, FCALL faucet | `src/app/api/money/pollar-in/route.ts`, `src/app/api/money/cashout/route.ts`, `src/app/api/faucet/fcall/route.ts` |
| Voice | ElevenLabs speech to text (Groq Whisper as backup) and text to speech | `src/app/api/voice/stt/route.ts`, `src/app/api/voice/tts/route.ts`, `src/components/VoiceButton.tsx` |
| Database | Supabase Postgres through its pooler; plain Postgres or Neon URLs also work but production uses Supabase | `src/lib/server/db.ts`, `db/001_init.sql` to `db/007_fcall.sql` |
| Supabase extras | Storage for page copies and profile photos, Auth identity record, Realtime broadcast | `src/lib/server/supabase.ts`, `src/lib/client/live.ts` |
| Solana program | Markets, vaults, verdicts, payouts and refunds | `program/src/lib.rs`, tests in `program/tests/program.test.mjs` |
| Scripts | Migrations, seed markets, end to end test, token metadata | `scripts/migrate.mjs`, `scripts/gen-migrations.mjs`, `scripts/seed.mjs`, `scripts/e2e.mjs`, `scripts/rules-test.mjs`, `scripts/mint-metadata.mjs` |

## The Solana program

`program/src/lib.rs`, Anchor 1.2, program id `9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo` on devnet.

| Instruction | Who signs | What it does |
|---|---|---|
| `create_market(id, rule_hash, deadline)` | referee key, treasury pays | Creates the market account with the rules fingerprint, the deadline and the token mint, plus a token vault owned by the market. The deadline must be in the future and at most a year away. |
| `bet(side, amount)` | the user's account key, treasury pays | Moves the market's token into the vault and records the stake in a position account. Refused after the deadline. |
| `settle(outcome, agree, evidence_hash, votes_hash)` | referee key only | At or after the deadline: records Yes, No or refund, how many referees agreed, and the two fingerprints. If nobody backed the winning side it becomes a refund. |
| `claim()` | the user's account key | Pays a winner `stake × pot ÷ winning side` from the vault, or the full stake on a refund. Can't be claimed twice. |

Events: `MarketOpened`, `BetPlaced`, `Verdict`, `Claimed`.

```mermaid
flowchart TB
    M["Market account<br/>rules fingerprint, deadline, mint,<br/>Yes pool, No pool, outcome"] --> V["Vault<br/>token account owned by the market"]
    M --> Pos["Position account per user<br/>Yes stake, No stake, claimed"]
    T["Treasury"] -->|"pays fees"| M
    R["Referee key"] -->|"only signer of settle"| M
```

## Who holds which key

| Key | Held by | Can do |
|---|---|---|
| Treasury | Our server | Pays all fees, holds Circle devnet USDC for welcome grants and seeds, FCALL mint authority, program upgrade authority |
| Referee | Our server | The only key that can open and settle markets |
| User account key | Our server, encrypted per user | Signs that user's bets and claims (custodial for devnet; own wallet signing comes before real money) |
| Pollar wallet | Pollar, for the user | Sends USDC into the user's Fair Call account and receives it back |

## Data stored

Postgres tables (see `db/*.sql`): users and sessions, markets (with rules, token mint, on chain addresses), bets, verdicts with each referee's vote and quote, money moves (welcome, Pollar in, cash out) and the FCALL faucet log. Supabase Storage keeps a copy of every page the referees read, named by its fingerprint, and profile photos as 256 px WebP.
