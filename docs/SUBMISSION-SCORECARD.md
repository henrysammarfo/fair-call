# Fair Call: Dev3pack submission scorecard

First checked Sat 28 Nov 2026, 22:30 Accra (UTC+0). Updated Sun 29 Nov 2026, 07:15 Accra (UTC+0). The repo is public at https://github.com/henrysammarfo/fair-call (default branch master; last feature commit `e3bddb8` at 05:52 Accra). Deadline was extended to **Sun 29 Nov 2026, 07:30 UTC (07:30 Accra)**.

## Sources re-read for this scorecard

- Official FAQ, read from the live site bundle: https://hack.dev3pack.xyz/faq ("How are projects judged?", "What do I need to submit?", "Demo video requirements", "Open source", "Plagiarism and reusing code", "Mainnet or devnet?", "How many tracks").
- Official site: https://hack.dev3pack.xyz/ (prizes, partners: Solana, Solana Mobile, Firecrawl, ElevenLabs, Supabase, Pollar).
- Official posts on X: $15k+ prizes, $5,000 Solana track, sponsor prizes from Firecrawl, ElevenLabs, Solana Mobile, Pollar, Supabase, ByteArena, 20 local tracks at $500 (Ghana is one), original deadline 7AM UTC, later extended to 07:30 UTC.
- Organiser guidance from local hubs: Chile hub (luma.com/ovbwi0fj): "an app people use, not a landing page", "the repo must be public: private is eliminated", "the README is complete: the judges' AI reads it too", local tracks "judged with the same criteria as the main prize". Superteam Türkiye hub (tr.superteam.fun/dev3pack/en): "if your product still works without the AI, the AI is just a feature; if it runs fine on a normal database without Solana, judges will notice", "use hosted services", "one strong use case", "never demo on a public RPC endpoint".
- Pollar's own post: "Build with wallets and payments using Pollar and compete for our prize."
- Not published publicly: separate written rubrics for the Firecrawl, ElevenLabs, Supabase, DeFi and Agentic prizes. The FAQ says judges check that a project really uses each partner it opts into, so each row below shows the real use, with code.

Scores are honest self-scores out of 100. Bar: 80 to pass, 90 is the target.

## 1. Official judging signals (FAQ: Product and Technical rubrics)

| Signal | Evidence | Score |
|---|---|---|
| **Eligibility compliance** | Built on Solana (own Anchor program on devnet). Solo student, Accra. MIT `LICENSE`. README section "Built before vs during the hackathon". No forked project. The GitHub repo is public. | 90 |
| **Product clarity** | One promise on every page: "Rules first. Proof always. Unclear means refund." Home hero, `/how-it-works`, README "60-second judge path". Plain words, no jargon (BIBLE §2). | 92 |
| **Real-world impact** | Answers the live dispute problem in prediction markets (README "The problem and who it is for": the July 2026 Polymarket rules lawsuit, Bloomberg's 9-wallet finding). Ghana-first roadmap (cedi, Bank of Ghana, Black Stars, mobile money via Pollar). | 90 |
| **Demo quality** | Recorded: 1:49 with ElevenLabs voiceover, https://faircall-app.vercel.app/demo/fair-call-demo.mp4 (plan in `docs/DEMO-SCRIPT.md`). | 90 |
| **Deployment** | Live app https://faircall-app.vercel.app (Vercel, Supabase). Program `9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo` on devnet. The live app matches commit `e3bddb8` (win cards, 29 Nov 05:52 Accra); the live end to end test passed on devnet. | 93 |
| **Repo quality** | Typed Next.js 15 app, `npm run typecheck`, ESLint, 38 program attack tests (`program/tests/program.test.mjs`), full end to end script (`scripts/e2e.mjs`), README, BIBLE, demo script, scorecard, MIT licence, `.env.example`, secrets never committed (history scanned for key patterns: clean). | 92 |
| **Solana / SDK depth** | Own Rust program (`program/src/lib.rs`): `create_market` stores the rules fingerprint before any bet, `bet` moves SPL tokens into a market-owned vault, `settle` stores outcome, agreement count and fingerprints of evidence and AI answers, `claim` pays winners or refunds. Treasury pays fees (users never need SOL). Memo receipts. | 93 |
| **Stage 2: code inspection** | Clear layout: `src/lib/server/{chain,referee,markets,ai}.ts`, `src/app/api/*`. Security: same-origin check on every write, hashed sessions, AES-256-GCM seat keys, prompt-injection guard, constant-time admin token. | 91 |
| **Stage 2: founder-market fit** | Student in Accra building for people who want a bet between friends settled fairly; Ghana local questions ship; mobile money is roadmap, not built yet; devnet test tokens first, honest custody notes. | 88 |
| **Stage 2: live demo verification** | Every claim links to a checkable thing: Explorer receipts from market pages, `/proof`, saved page copies in Supabase Storage. Judges can make a market themselves on `/make`. The live app uses a dedicated Helius devnet RPC (server side only), not the public endpoint. | 91 |

## 2. Submission checklist (FAQ "What do I need to submit?" + hub guidance)

| Item | Status |
|---|---|
| Project name, one-liner, description, category, hub | Drafted in `SUBMIT-FIELDS.md` (hub: Ghana). |
| Contract / program address | `9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo` (devnet; FAQ accepts devnet). |
| Images | Use `/workspace/shots/v12/` (phone and desktop, dark and light, Make flow). |
| Demo video under 3:00, product in action | Recorded, 1:49. |
| Public repo | Public: https://github.com/henrysammarfo/fair-call (MIT, secret scan clean). |
| Live link | https://faircall-app.vercel.app |
| Complete README (judges' AI reads it) | Judge path, partner jobs, architecture, program instructions, custody, before vs during, run it yourself, tests, roadmap, licence and legal. |
| An app, not a landing page | Markets, Make (chat), My bets, Proof, Me; real devnet transactions. |
| Legal | `/terms`, `/privacy`, `/disclaimer` (devnet test tokens, not gambling), linked in every footer, on sign in and on Me. |

## 3. Tracks

| Track | What judges check | Evidence | Score |
|---|---|---|---|
| **Solana: Best App Overall** | Same signals as section 1. | Section 1. | 91 |
| **Solana: DeFi** | Real on-chain money logic. | Market vault PDA owned by the market, pari-mutuel payout `stake × pot ÷ winning pool`, automatic refund when nobody backed the winner, claim-once positions, 38 attack tests on the program. Two devnet tokens: USDC (Circle devnet) and FCALL, our own token with a rate limited faucet. | 88 |
| **Solana: Agentic** | AI that acts on chain, not a chat feature. | Three AI referees read sources (Firecrawl), vote with quotes that are machine-checked, and the referee key signs `settle` and memo receipts on chain without a human. The Make page referee streams its reasoning and drafts the rules that get locked. Passes the hub test: remove the AI and nothing settles; remove Solana and the rules are no longer locked. | 90 |
| **Pollar** | Built with Pollar wallets and payments. | Google / email sign in, token verified server side (`src/lib/server/pollar.ts`, `src/app/api/auth/pollar`), Google profile photo used as the default avatar, Pollar Solana wallet shown on Me, Add money from Pollar (`/api/money/pollar-in`), Send money out (`/api/money/cashout`), a button that opens Pollar's ramp when Pollar has a route open (no cedi or mobile money flow is built yet). Solana is enabled for the app in the Pollar dashboard. | 90 |
| **Firecrawl** | Real use. | Reads the exact source pages named in the locked rules at verdict time, never searches the open web, none readable means refund (`src/lib/server/referee.ts`); pages saved to Supabase Storage by fingerprint. | 92 |
| **ElevenLabs** | Real use. | Speech to text on the Make chat mic (`/api/voice/stt`, Scribe first, Whisper on Groq if ElevenLabs is down; checked end to end: a spoken "Will it rain in Accra tomorrow?" became the question, the referee answered, the rules locked). Text to speech for verdicts (Listen, `/api/voice/tts`; ElevenLabs, with the device voice used only if that call fails). | 92 |
| **Supabase** | Real use. | Postgres is the only database (RLS on), Auth identity record per user, Storage for every page the referees read, Realtime pushes bets and verdicts (`src/lib/server/supabase.ts`, `src/lib/client/live.ts`). | 92 |
| **Ghana local track** | Same criteria as the main prize. | Built in Accra, Accra examples in the app (Make ideas, voice demo), Ghana-first roadmap, GMT times. | 90 |
| Solana Mobile | Mobile app on Solana Mobile. | Not targeted: phone web app only, no Mobile Wallet Adapter. Leave unticked. | n/a |

## 4. Gaps and who closes them

| Gap | Fix | Owner |
|---|---|---|
| Repo is public | Done: https://github.com/henrysammarfo/fair-call is public (default branch master). | Done |
| Demo video | Recorded (1:49) and live at /demo/fair-call-demo.mp4. | Done |
| Admin token still set | Remove `FC_ADMIN_TOKEN` from Vercel after the final live end to end run, right before submitting. | Henry's final step |

## 5. Quality checks done (from the v12 pass, still true of the live app)

- Avatars: 16 Fair Call faces, photo upload (type and size checked, cropped to 256 px WebP on the server, stored in Supabase Storage), Google photo by default; faces of the people in each market on cards, tickets, the market page and the live ticker.
- Price chart: drawn at real pixel size with gutters for the % scale and time labels, 5% ticks always including 50%, crosshair and value chip; checked at 390 and 1440 px, dark and light.

- Light mode contrast: automated WCAG audit on every page, phone and desktop (text 4.5:1, icons 3:1). Remaining flags are false positives on gradient buttons, checked by eye in the screenshots. Dark mode re-audited: no regressions, and older dark footer and table text was raised to AA too.
- Make chat: typed and spoken questions, live streamed referee note, approval card with Edit / Cancel / Approve and lock, lock receipt link; phone and desktop, dark and light.
