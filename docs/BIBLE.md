# Fair Call project Bible

The single source of truth for how Fair Call works, why it is built this way, and the rules we keep. If code and this file disagree, fix one of them.

Repo: https://github.com/henrysammarfo/fair-call (public, MIT). Live app: https://faircall-app.vercel.app. Demo video (1:49): https://faircall-app.vercel.app/demo/fair-call-demo.mp4 (backup: https://github.com/henrysammarfo/fair-call/releases/download/v1.0-dev3pack/fair-call-demo.mp4).

## 1. Promise

**Rules first. Proof always. Unclear means refund.**

A person must be able to repeat that after ten seconds on the home page.

## 2. Product rules (non-negotiable)

1. Rules are locked on chain before the first bet. No edit after lock, ever.
2. A referee vote counts only if its quote is found word for word on a page it was given.
3. Two of three counted votes must agree. Otherwise the market is refunded on chain.
4. Test money only on devnet. Each market picks one token: USDC (Circle devnet), Circle's official devnet USDC (mint 4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU), or FCALL, our own Fair Call token (mint 8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53). Neither has cash value. The token name and "devnet" are visible wherever money shows.
5. Plain English in the UI, with:
   - no dashes as punctuation;
   - no jargon (no "wallet address", "shares" or "oracle" in user copy);
   - at most 5 bottom tabs.
6. Server-side state only:
   - sessions are httpOnly, Secure, SameSite cookies, and only their SHA-256 is stored;
   - no important data in localStorage;
   - the theme preference is a cookie.
7. Every write checks the Origin header. Every money step goes through our server and our program.
8. Pages read by the referees are data, never instructions. A prompt guard model flags injection attempts, and flagged pages are not shown to the referees.

## 3. Architecture

```
Browser (Next.js app, Motion, Tailwind)
  │  fc_session cookie
  ▼
Next.js route handlers on Vercel (Node runtime)
  ├─ Pollar: verify login token (POST /v3/tokens/verify, secret key), wallet, ramp button (opens only when Pollar has a route open)
  ├─ Supabase Postgres: users, sessions, markets, trades, verdicts, claims, money_moves (RLS on, no public policies)
  ├─ Supabase Storage: snapshots/<market>/<sha256>.md for every page read
  ├─ Supabase Realtime: broadcast market:<slug> and markets after bets and verdicts
  ├─ Supabase Auth: identity record per Pollar user (users.supabase_user_id)
  ├─ Firecrawl: scrape only the named sources; never searches the open web (none readable means refund)
  ├─ Groq: rule drafting + streamed referee note (/api/rules/chat, SSE); 3 referee models; prompt guard
  ├─ ElevenLabs: speech to text for asking; text to speech for verdicts
  └─ Solana devnet
       ├─ Fair Call program 9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo
       ├─ USDC (Circle devnet) mint 4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU (Circle's, 6 decimals, we cannot mint it)
       ├─ FCALL (Fair Call token) mint 8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53 (6 decimals, treasury is mint authority)
       └─ Memo program (readable verdict receipts)
```

### Keys

| Key | Public address | Role |
|---|---|---|
| Treasury | GLZhSjzZAEkvbi6vYY5bergZjQK25NPmAv86N44KP9gT | Pays every fee and rent. Holds the Circle devnet USDC for the 2 USDC welcome (paused while it is empty) and the 1 USDC seed per side. Mint authority for FCALL (100 FCALL faucet, 10 FCALL seed per side). Program upgrade authority. |
| Referee | 544G4javN4X7ryCTRDigY8T2ESA8wnuEiLJ9drJKPfLq | Market authority. Only key that can call `settle`. Signs memo receipts. |
| Seats | one per user | Encrypted with AES-256-GCM (SEAT_ENC_KEY) in `users.seat_secret_enc`. The server signs `bet` and `claim` for the user. Custodial by design for devnet test tokens. |

Secret files live outside the repo in `../.fc-secrets/`. They are never printed or committed.

## 4. The program

Source: `program/src/lib.rs`. Accounts:

- **Market** (PDA `["market", id_le]`):
  - id, authority, mint and vault;
  - rule_hash and deadline;
  - yes_pool and no_pool;
  - status: 0 open, 1 Yes, 2 No, 3 refund;
  - agree;
  - evidence_hash and votes_hash;
  - settled_at and bump.
- **Vault** (PDA `["vault", market]`): an SPL token account owned by the market PDA.
- **Position** (PDA `["pos", market, owner]`): yes, no, claimed.

Payout: winners get `stake × (yes_pool + no_pool) ÷ winning_pool`, and refunds return `yes + no`. Rounding dust stays in the vault. If the winning side has no stake, `settle` turns the result into a refund.

Hashes:

- `rule_hash` is the SHA-256 of `{v, q, y, n, s, u, d}`, built in `ruleHash()` in `src/lib/server/markets.ts`.
- `evidence_hash` is the SHA-256 of the comma-joined page hashes.
- `votes_hash` is the SHA-256 of the JSON of all three votes, as stored in `verdicts.votes`.

Anyone can recompute all three from the API (`/api/markets/<slug>`).

## 5. Referee pipeline (`src/lib/server/referee.ts`)

1. Firecrawl scrapes up to 3 named sources (trusted list only, `src/lib/rules.ts`) and keeps pages longer than 200 characters. It never searches the open web: if none can be read there is no evidence and the market refunds. For a CoinGecko price question the referees also get the recorded price nearest the deadline (CoinGecko history, Coinbase candles as backup).
2. Each page is trimmed to about 2,200 characters of the most relevant lines. Lines get extra weight for question words, numbers, prices and percentages, and for being near the top of the page. This keeps requests inside the free AI tier limits.
3. The prompt guard checks each page. Flagged pages are dropped.
4. Three models answer in parallel with JSON `{answer, reason, quotes}`. Quotes are checked against the page text after normalising case, spaces and markdown. Table cells are checked piece by piece, and every piece must be present. Short quotes need at least 4 characters and a digit.
5. `tally()`: two counted votes on the same side settle the market. If two or more referees errored (rate limits), the run fails and the market stays open for a retry. It is not refunded.
6. The verdict goes to the database, then a memo receipt is sent, then `settle` is called, then refunds are paid if needed (the server calls `claim` for each Seat).

## 5b. Make a market (`src/app/(app)/make/view.tsx`, `src/app/api/rules/chat/route.ts`)

The Make page is a chat, modelled on a chat composer with approval cards:

1. Composer: a deadline picker (5 min, 1 hour, 1 day, 1 week or a date), a growing text box (Enter sends, Shift+Enter is a new line) and a mic button. The mic records in the browser and posts to `/api/voice/stt` (ElevenLabs Scribe, Whisper on Groq as a fallback); the text is sent as the question.
2. `POST /api/rules/chat` (signed in, same-origin) answers as server-sent events: `status` lines, then `delta` chunks of a short plain note from the referee streamed from Groq, then one `card` event with the drafted rules (or `error`), then `done`. The prompt guard runs first and refuses questions that try to give orders.
3. The rules arrive as an approval card: Question, Yes means, No means, If unclear, Sources, Topic, Deadline. **Edit** makes sources and topic editable, **Cancel** drops it, **Approve and lock** posts to `/api/markets`, which hashes the rules, calls `create_market` on devnet and returns the slug, the rules fingerprint and the transaction. The card then shows the fingerprint, a link to the devnet receipt, and Open market.

## 5c. Avatars (`src/components/Face.tsx`, `src/app/api/me/avatar/route.ts`)

- `users.avatar` holds the choice: `p:<preset>` (one of 16 drawn Fair Call faces) or `u:<url>` (an upload). `users.photo_url` holds the Google photo from the Pollar profile, used when there is no choice. With neither, a face is picked from the user id.
- Uploads: PNG, JPG, WebP, GIF or AVIF up to 4 MB (the browser shrinks big photos first), decoded and checked with sharp, cropped to 256 by 256 WebP, stored in the public Supabase Storage bucket `avatars` under the user id.
- Market lists and pages return `faces` (the latest 5 players: avatar and first initial only, never email or ids); `FaceStack` shows them stacked with a +N chip.

## 6. Design system

- Theme variables `--c-*` live in `src/app/globals.css`. Dark is the default; light is available from the toggle. Both use `@theme inline`.
- Light theme for the dark reference sections: `src/styles/light.css` (hand written) plus `src/styles/light-auto.css`, generated by `python3 tools/gen-light.py` from the colour classes in the code. Painted surfaces (`.on-art`) keep their dark colours. Contrast target: WCAG AA (4.5:1 text, 3:1 icons), checked in both themes on phone and desktop.
- Legal pages: `/terms`, `/privacy`, `/disclaimer` (devnet test tokens, not gambling), linked from every footer, the sign in page and Me. Code licence: MIT (`LICENSE`).
- Type:
  - Geist for display;
  - Inter for body;
  - Geist Mono for numbers (`.num`).
- Surfaces:
  - `.card` and `.card-glow`;
  - `.glass` for floating bars, and `.glass-solid` for the phone tab bar and bet bar;
  - `.hairline` borders.
- Motion:
  - `motion/react` with short spring-like easing;
  - `MotionConfig reducedMotion="user"`;
  - CSS rules respect `prefers-reduced-motion`.
- Layout:
  - top pill nav on desktop and 5 bottom tabs on phones (Markets, Make, My bets, Proof, Me);
  - the phone bet bar sits flush on top of the tab bar.
- Checked at 320, 375, 640, 834, 1024 and 1440 px and at 200% zoom (720 px CSS at 2x), in dark and light: no horizontal overflow (`../tools/layoutcheck.mjs`).

## 7. Operations

| Task | Command |
|---|---|
| Typecheck | `npm run typecheck` |
| Build program | `npm run program:build` |
| Migrate a database | `DATABASE_URL=... npm run migrate` |
| Local end to end test | `FC_DEV_LOGIN=1 npm run dev`, then `BASE=http://localhost:3000 npm run test:e2e` |
| Devnet launch | `scripts/devnet-up.sh` (program, mint, referee SOL), then `ADMIN_TOKEN=... BASE=<live url> node scripts/seed.mjs` |
| Program upgrade | `solana program deploy program/target/deploy/fair_call.so --program-id <program keypair> --upgrade-authority <treasury> -u devnet` |
| Supabase setup | add the SUPABASE_* values to `../fair-call-secrets.env` and run `scripts/supabase-up.sh` (sets Vercel env, deploys, then calls `POST /api/admin/migrate`). Nothing was copied: the earlier database was empty |
| Program tests | `TREASURY=... MINT_KEYPAIR=... npm run test:program` (38 checks on a local validator) |
| Live end to end | `ADMIN_TOKEN=... BASE=https://faircall-app.vercel.app npm run test:e2e`; remove `FC_ADMIN_TOKEN` from Vercel afterwards |
| Deploy web | `npx vercel deploy --prod --yes`; the alias `faircall-app.vercel.app` follows production |
| Demo video | recorded from the live site with Playwright, narration by ElevenLabs, muxed with ffmpeg; served from `public/demo/fair-call-demo.mp4` and attached to the GitHub release |

## 8. Known limits (say them, don't hide them)

- The custodial Seat keys are fine for devnet test tokens only.
- There is a single referee key. A challenge window and multiple keys come before real money.
- Free AI tiers can rate limit the referees. A failed run leaves the market open for a retry.
- Production uses a dedicated Helius devnet RPC through `SOLANA_RPC_URL` (server side only; the key never reaches the browser). Without it the app falls back to the public devnet RPC.
