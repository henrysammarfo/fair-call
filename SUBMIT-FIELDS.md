# Dev3pack submission fields (draft for Henry to paste; do not submit from here)

**Project name:** Fair Call

**One-liner (job first):** Bet on anything with friends: the rules are locked before the first bet, three AI referees settle it with quotes you can check, and if they can't agree everyone gets their money back.

**Short description (about 50 words):**
Fair Call is a prediction market where nobody can argue about the result. An AI drafts plain rules, you lock them, and their fingerprint goes into our Solana program before anyone bets. After the deadline, three AI referees read the named pages and must quote them word for word. Two must agree, or everyone is refunded.

**Long description:**
Prediction markets fail on one question: who decides what happened? This year Polymarket traders sued over rules they say changed after bets were placed, and a handful of wallets control the votes that settle disputes.

Fair Call fixes the referee.

1. Ask any yes or no question in plain words, typed or spoken (ElevenLabs).
2. An AI writes the rules: what counts as Yes, what counts as No, which pages decide it, and what happens if it's unclear. You edit them, then lock them. Our own Rust program on Solana stores the rules fingerprint and opens a vault for the market before any bet can exist.
3. People bet practice dollars with one tap. Each bet is a real devnet transaction into the vault. Sign in is Google or email through Pollar: no wallet, no seed words, no fees.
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
- Solana Mobile: only if the PWA plus Mobile Wallet Adapter step gets done; otherwise leave it unticked

**Live demo URL:** https://faircall-app.vercel.app

**GitHub repo:** https://github.com/henrysammarfo/fair-call (must be public before submitting: Dev3pack says open source is mandatory, and organisers have said private repos are removed. Run the secret scan first.)

**Solana program address (devnet):** 9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo

**Demo video (under 3 minutes):** _paste link_

**How judges can test in 60 seconds:** Open the live URL, press Markets, pick the Settled tab and open a market: read the three quotes marked Found on page, press Listen, then press "Verdict saved in our program" to see the on-chain record. To make a market, sign in with Google or email through Pollar (100 practice dollars), open Make, type or say a yes or no question, watch the referee answer live, then press Approve and lock on the rules card: it links to the Solana receipt.

**What was built during the hackathon:** All code: the Next.js app, the server and database, the referee pipeline, the Anchor program, the design and the docs. Before the hackathon there was only idea research. The first version traded through the pm-AMM program; on 28 Nov it was replaced by our own program so that markets, the vault, verdicts and refunds are ours.

**Tech stack:**
- Solana (Anchor 1.2 Rust program, @solana/web3.js, SPL Token)
- Next.js 15 and TypeScript
- Supabase (Postgres, Auth, Storage, Realtime)
- Pollar (login, wallet, ramp quote)
- Firecrawl (page reading)
- Groq (three referee models and a prompt-attack guard)
- ElevenLabs (speech to text, text to speech)
- Vercel

**Partner use, one line each:**
- **Pollar:** Google or email sign in verified on our server, Pollar wallet top-ups, and a bank or mobile money ramp quote in test mode.
- **Firecrawl:** reads the exact source pages named in each market's locked rules at verdict time; search only as a fallback.
- **ElevenLabs:** speak your question; hear the verdict with the quote it rests on.
- **Supabase:** main Postgres database; Auth identity mirror for Pollar users; Storage copies of every page the referees read; Realtime live updates.

**Team:** Henry Sam Marfo (solo), Accra, Ghana.

**Anything else:** MIT licensed. Terms, Privacy and the practice money notice are at /terms, /privacy and /disclaimer. Practice money only, on Solana devnet. Custody is honest and documented: user keys are encrypted server side for the practice version; own-wallet signing comes before any real money.
