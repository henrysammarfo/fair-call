# Dev3pack submission fields (ready to paste into app.dev3pack.xyz)

Everything below is final copy. Repo is public, video is live, site is live. Paste field by field.

## Step 1 of the app.dev3pack.xyz form (exact values)

**Project Name** (50 max): Fair Call

**One-liner** (120 max): Bet on anything in USDC on Solana: rules lock first, three AI referees quote the source, unclear means refund.

**Partner tracks to tick:** Best App Overall on Solana; Best DeFi App on Solana; Best Agentic App on Solana; Best Solana app using Firecrawl; Best Solana app built with ElevenLabs; Best Solana app powered by Pollar; Best Solana app using Supabase. Do NOT tick Best Seeker Mobile App or Byte.

**Category:** DeFi

**Have you vibecoded your project using NoahAI?** No

**When did you build this project?** I built this project during the hackathon

**Smart Contract / Program Address:** 9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo

**Submitting from a local hub?** Accra / Ghana if listed (else leave empty; the Ghana local track is judged from the hub)

**Description** (300 words max, this is about 260):
Prediction markets break on one question: who decides what happened? This year Polymarket traders sued over rules they say changed after bets were placed, and a handful of wallets control the votes that settle disputes. Fair Call fixes the referee.

Ask any yes or no question in plain words, typed or spoken (ElevenLabs speech to text). An AI referee answers live and writes the rules: what counts as Yes, what counts as No, which pages decide it, and what happens if it is unclear. You approve, and our own Anchor program on Solana devnet stores the rules fingerprint and opens a vault for the market before anyone can bet.

People bet with one tap in the token each market picked: USDC (Circle devnet) or FCALL, our own Fair Call token. Each bet is a real devnet transfer into the market's vault. Sign in is Google or email through Pollar: no wallet, no seed words, no fees.

After the deadline, Firecrawl reads the exact pages named in the rules. Three different AI models answer on their own, and a vote only counts if its quote is found word for word on the page. Two must agree. The program records the outcome, the agreement count and fingerprints of the pages and every AI answer, then pays winners from the vault. If the referees cannot agree, the program refunds every stake. Press Listen to hear the verdict and the quote it rests on (ElevenLabs text to speech; the device voice is used only if that call fails).

Supabase holds the data, keeps a copy of every page the referees read, stores profile pictures and pushes every bet and verdict live. Built solo in Accra.

**Tech Stack** (multi select; pick whichever of these appear): Solana, Rust, Anchor, TypeScript, Next.js, React, Node.js, Tailwind CSS, Supabase, PostgreSQL, Vercel, Pollar, Firecrawl, ElevenLabs, Groq, OpenAI (gpt-oss models via Groq)

**Per track integration answers** (if a track opens its own "Describe your integration" and "Code snippet / GitHub link" boxes): use the matching paragraph in "Per track answers" below; for the code link use the file named there, e.g. https://github.com/henrysammarfo/fair-call/blob/master/src/lib/server/referee.ts for Firecrawl.

**Steps 3 to 5 (links, video, team):** Live demo https://faircall-app.vercel.app, repo https://github.com/henrysammarfo/fair-call, video link below, team Henry Sam Marfo (solo).

---

## Longer copy (for any extra boxes)

**Project name:** Fair Call

**One-liner (job first):** Bet on anything with friends: the rules are locked before the first bet, three AI referees settle it with quotes you can check, and if they can't agree everyone gets their money back.

**Short description (about 50 words):**
Fair Call is a prediction market where nobody can argue about the result. An AI drafts plain rules, you lock them, and their fingerprint goes into our Solana program before anyone bets. After the deadline, three AI referees read the named pages and must quote them word for word. Two must agree, or everyone is refunded.

**Long description:**
Prediction markets fail on one question: who decides what happened? This year Polymarket traders sued over rules they say changed after bets were placed, and a handful of wallets control the votes that settle disputes.

Fair Call fixes the referee.

1. Ask any yes or no question in plain words, typed or spoken (ElevenLabs).
2. An AI writes the rules: what counts as Yes, what counts as No, which pages decide it, and what happens if it's unclear. You edit them, then lock them. Our own Rust program on Solana stores the rules fingerprint and opens a vault for the market before any bet can exist.
3. People bet USDC (Circle devnet) or FCALL with one tap. Each bet is a real devnet transaction into the vault. Sign in is Google or email through Pollar: no wallet, no seed words, no fees.
4. After the deadline, Firecrawl reads the pages named in the rules. Three different AI models answer on their own. A vote only counts if its quote is found word for word on the page. Two counted votes must agree.
5. The program records the verdict: the outcome, how many referees agreed, and fingerprints of the pages and of every AI answer. Winners claim their share of the pot from the vault. If the referees can't agree, the program refunds every stake.
6. Press Listen to hear the verdict, the reason, and the exact quote it rests on.

Supabase holds the app data server side, keeps a copy of every page the referees read, and pushes every bet and verdict to open screens live. Built in Accra by a student, for anyone who wants a bet settled fairly.

**Track(s) to tick:**
- Solana: Best App Overall
- Solana: Best DeFi App
- Solana: Best Agentic App
- Pollar
- Firecrawl
- ElevenLabs
- Supabase
- Ghana local track (Ghana hub)
- Solana Mobile (Seeker): leave unticked; it needs a native Android APK with Mobile Wallet Adapter

**Hub / region:** Ghana (Accra)

**Category:** DeFi / Consumer (prediction markets)

**Live demo URL:** https://faircall-app.vercel.app

**GitHub repo:** https://github.com/henrysammarfo/fair-call (public, MIT, secret scan clean with gitleaks over all history and the working tree)

**Solana program address (devnet):** 9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo

**Demo video (1:49, 720p, voiceover):** https://faircall-app.vercel.app/demo/fair-call-demo.mp4

Backup link (GitHub release asset, downloads the same file): https://github.com/henrysammarfo/fair-call/releases/download/v1.0-dev3pack/fair-call-demo.mp4

If the form only accepts YouTube or Loom, upload `fair-call-demo.mp4` there as Unlisted and paste that link instead.

**How judges can test in 60 seconds:** Open the live URL, press Markets, pick the Settled tab (it includes USDC and FCALL markets, and Refunded cards) and open a market: read the three quotes marked Found on page, press Listen (ElevenLabs text to speech; the device voice is used only if that call fails), then press "Verdict saved in our program" to see the on-chain record. For a refunded example, open https://faircall-app.vercel.app/markets/will-the-accra-metropolitan-assembly-announce-free-7228. To make a market, sign in with Google or email through Pollar (2 USDC (Circle devnet) welcome while the treasury has it, plus 100 free FCALL from Get on the Me page), open Make, type or say a yes or no question, watch the referee answer live, pick USDC or FCALL, then press Approve and lock on the rules card: it links to the Solana receipt.

**What was built during the hackathon:** All code: the Next.js app, the server and database, the referee pipeline, the Anchor program, the design and the docs. Before the hackathon there was only idea research. The first version traded through the pm-AMM program; on 28 Nov it was replaced by our own program so that markets, the vault, verdicts and refunds are ours.

**Tech stack:**
- Solana (Anchor 1.2 Rust program, @solana/web3.js, SPL Token)
- Next.js 15 and TypeScript
- Supabase (Postgres, Auth, Storage, Realtime)
- Pollar (login, wallet, ramp button)
- Firecrawl (page reading)
- Groq (three referee models and a prompt-attack guard)
- ElevenLabs (speech to text, text to speech)
- Vercel

**Partner use, one line each:**
- **Pollar:** Google or email sign in verified on our server, Pollar wallet top-ups (needs devnet USDC in the Pollar wallet), and a button that opens Pollar's ramp when Pollar has a route open and says so plainly when it does not.
- **Firecrawl:** reads the exact source pages named in each market's locked rules at verdict time; if they cannot be read, the market refunds.
- **ElevenLabs:** speak your question (Scribe first, Whisper on Groq if ElevenLabs is down); hear the verdict with the quote it rests on (ElevenLabs text to speech; the device voice is used only if that call fails).
- **Supabase:** main Postgres database; Auth identity mirror for Pollar users; Storage copies of every page the referees read; Realtime live updates.

**Team:** Henry Sam Marfo (solo), Accra, Ghana.

**Anything else:** MIT licensed. Terms, Privacy and the test USDC notice are at /terms, /privacy and /disclaimer. Each market bets in USDC (Circle devnet, mint 4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU) or FCALL (our own Fair Call token, mint 8wDXRb96LRXWyGT1EifR3w7VMKzpGMXBWdy6QRUjYi53, free from a rate limited faucet). Both have no cash value. Settlement safeguards (betting cutoff, price at the deadline, trusted sources only, named sources only, fail closed injection guard) are listed in the README under How markets settle. Custody is honest and documented: user keys are encrypted server side for the devnet version; own-wallet signing comes before any real money.

## Per track answers (paste where the form asks "how does your project use this track" or similar)

**Solana: Best App Overall**
Fair Call is a working consumer app on Solana devnet: our own Anchor program (9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo) locks each market's rules fingerprint, holds every stake in a per market vault, records the referee verdict, pays winners and refunds everyone when the referees can't agree. Every bet, lock and verdict links to Solana Explorer from the page it happened on, and /proof lists them all.

**Solana: Best DeFi App**
Each market is an on chain escrow: bets are SPL token transfers into a program owned vault, the program alone settles payouts pro rata from the pot, and an unclear result triggers a program enforced full refund. Rules are locked by hash before the first bet, so nobody (us included) can change them after money is in.

**Solana: Best Agentic App**
AI agents do the settling on chain without a human. Firecrawl reads the exact pages named in the locked rules, three different AI referees vote on their own, a vote counts only if its quote is found word for word on the page, and the referee key signs the settle instruction with fingerprints of the pages and every AI answer. On /make an AI referee streams its reasoning live and drafts the rules that get locked on chain. Remove the AI and nothing settles; remove Solana and the rules are no longer locked.

**Pollar**
Sign in with Google or email through Pollar, verified on our server; the Google profile photo becomes the default avatar; each user gets a Pollar Solana wallet shown on Me; Add money and Send money flows between the Pollar wallet and the Fair Call account, plus a button that opens Pollar's ramp when Pollar has a route open. A cedi and mobile money ramp is roadmap, not built yet.

**Firecrawl**
Firecrawl is how the referees see the world: at verdict time it scrapes the exact source pages written into the locked rules (no open web search: if they cannot be read the market refunds), and every page copy is saved by fingerprint so anyone can check the quote the verdict rests on.

**ElevenLabs**
Speech to text: press the mic on /make and say your question; ElevenLabs Scribe turns it into the market question (Whisper on Groq is the backup if ElevenLabs is down). Text to speech: press Listen on any verdict to hear the answer, the reason and the exact quote (ElevenLabs; the device voice is used only if that call fails). The demo video narration is also ElevenLabs.

**Supabase**
Supabase is the whole backend: Postgres is the only database (RLS on), Auth keeps an identity record for each Pollar user, Storage keeps every page the referees read plus profile pictures (resized to 256 px WebP on the server), and Realtime pushes every bet and verdict to open screens live.

**Ghana local track**
Built solo in Accra by a student. Ghana questions ship in the app (Accra weather, Black Stars, Bank of Ghana inflation, Accra Metropolitan Assembly), times are GMT, and the roadmap (not built yet) is Ghana first: cedi pricing and mobile money in and out through Pollar's ramp before any real money.
