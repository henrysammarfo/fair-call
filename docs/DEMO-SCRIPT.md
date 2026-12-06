# Ticket: pitch, one-liner, short description and 3-minute video script

Why this shape: Colosseum says the pitch video is the first thing judges watch, must be under 3 minutes, must say who the product is for and what problem it solves early, include the team's background and why you started, any user feedback you really have, and explain how Solana is used. It says a clear story beats fancy editing, and warns against buzzwords, vague or over-technical talk, and flashy visuals with little substance. Devpost's guidance adds: put the app on screen within 10 seconds, show it really working with realistic data, and tie everything back to the problem and the person who has it. Past winners (Frontier, June 2026) all open with one concrete sentence on what it is and who it is for, then show a real flow.

## One-line pitch (13 words, formula: product + user + thing + without the old pain)
**Ticket lets Fed, CPI, peso and SOL watchers back a result with a locked rule.**

Shorter spoken version: "Ticket: bet on a real number, and the rule is locked on Solana before anyone stakes."

## Short submission description (about 110 words)
Prediction apps are good at taking bets and bad at ending them. When the day comes, people argue about what counted, which source wins and who decides. Ticket is for people who follow real numbers (the Fed, a CPI print, the Argentine peso, SOL's price) and want a small, fair yes or no ticket without learning how trading markets work. Every ticket names one official source and writes its rule on Solana before the first stake. Stakes sit in a shared pool on pm-AMM. SOL tickets settle by reading the Pyth price on chain. If nobody can settle, everyone gets their money back. Devnet, practice money, not audited. Built on my earlier app Fair Call; what is new is listed in the README.

## Recording plan
Phone (iPhone 14), live app https://ticket-fun.vercel.app, private window, screen recording with your own voice (voice-over is fine). Before recording: `/api/health` must show `treasuryLow: false` (so the $5 sign-up grant works). Rehearse once. Keep it at or under 2:55. Do not show private keys or emails. Say only what the app really does today.

## Shot-by-shot script (about 400 spoken words)

| Time | On screen | Say |
|---|---|---|
| 0:00 | Ticket app already open on the Fed ticket, rule card visible, "Rule locked on Solana" badge | **Hook (first 10s):** "Two people bet on the Fed, then argue about who won. Ticket makes that impossible. You can only lose what you stake. No liquidation." |
| 0:08 | Landing page, then the three promises | "I'm Henry, a student in Accra. Prediction apps take your bet easily and end it badly: what counted, which source, who decides. People who follow the Fed, inflation, the peso or SOL feel this most. I built Ticket for them." |
| 0:25 | Tap Get started, enter an email | "Here is the whole thing live. I sign in with an email. No wallet and no seed words." |
| 0:35 | Account: balance $5 | "Ticket makes me a Solana wallet and sends me five dollars of practice money. It is Circle's devnet USDC, so it is free and cannot cost real money." |
| 0:48 | Now, open the Fed ticket | "This ticket asks: will the Fed cut rates on the ninth of December? Staking closes before the decision." |
| 0:58 | Scroll to the rule card, tap the Locked rule link (Solana Explorer) | "This is the rule: what counts as Yes, what counts as No, the source, and when everyone is refunded. It was written on Solana before the first stake. Nobody can change it, including me." |
| 1:20 | Tap Yes, $1, confirm | "Four taps. Yes, one dollar, confirm." |
| 1:30 | Receipt, then My tickets | "That is a real transaction on Solana. Here is my receipt, and my ticket." |
| 1:42 | A settled SOL ticket, evidence section | "SOL tickets settle themselves. Anyone can read the Pyth price on Solana and settle it, with no key from me. Here is one that settled, with its receipt." |
| 1:58 | Fed ticket evidence note | "For the Fed, CPI and exchange rates, I read the official page and save a proof code of that page on Solana with the result. That is the one thing you have to trust, so the app says so." |
| 2:10 | Show the ticket's pool and the pm-AMM link | "Stakes sit in a shared pool on pm-AMM. The losing side pays the winners. I take no fee. If nobody can settle, anyone can void the ticket and everyone gets their money back." |
| 2:25 | /numbers page | "Here are the real numbers: real people, real stakes. Test accounts and house money are left out. It is early, and this is what it honestly shows." |
| 2:38 | Why Solana (talking over the explorer link or logo) | "Why Solana: the rule, the money and the result are all public on one chain, and a stake costs a fraction of a cent. Why pm-AMM: the pool and the refund rule come from a market program built for outcomes, not from me." |
| 2:48 | Landing logo | **Close:** "Ticket. Pick a side on what happens next. Try it at ticket-fun dot vercel dot app. Devnet, practice money, not audited." |

## Honesty checklist
- Say devnet and not audited once, in the opening minute or the close.
- Do not claim users, volume or feedback that the numbers page or your messages do not show. If testers have given real feedback by recording time, add one real sentence at 2:25.
- Do not mention Fortnite tickets, mainnet, or the AI chat (not built).
- Test every link in a private window before you submit.

## Optional second video (2 to 3 minutes, technical, for the pm-AMM bounty)
Show: the rule locked on chain by `ticket_oracle` (explorer), the pm-AMM bet vault holding the stakes, a Pyth price ticket being settled by anyone, `node scripts/verify-onchain.mjs` printing that every recorded stake exists on Solana and the pool totals match, and the 37 on-chain program tests. Do not repeat the pitch.

## Spoken script (read this aloud, ~2:50)

Use this to record the audio now. Pause where a new shot starts. Stay at or under 2:55.

**0:00.** Two people bet on the Fed, then argue about who won. Ticket makes that impossible. You can only lose what you stake. No liquidation.

**0:10.** I'm Henry, a student in Accra. Prediction apps take your bet easily and end it badly: what counted, which source, who decides. People who follow the Fed, inflation, the peso or SOL feel this most. I built Ticket for them.

**0:25.** Here is the whole thing live. I sign in with an email. No wallet and no seed words.

**0:35.** Ticket makes me a Solana wallet and sends me five dollars of practice money. It is Circle's devnet USDC, so it is free and cannot cost real money.

**0:48.** This ticket asks: will the Fed cut rates on the ninth of December? Staking closes before the decision.

**0:58.** This is the rule: what counts as Yes, what counts as No, the source, and when everyone is refunded. It was written on Solana before the first stake. Nobody can change it, including me.

**1:20.** Four taps. Yes, one dollar, confirm.

**1:30.** That is a real transaction on Solana. Here is my receipt, and my ticket.

**1:42.** SOL tickets settle themselves. Anyone can read the Pyth price on Solana and settle it, with no key from me. Here is one that settled, with its receipt.

**1:58.** For the Fed, CPI and exchange rates, I read the official page and save a proof code of that page on Solana with the result. That is the one thing you have to trust, so the app says so.

**2:10.** Stakes sit in a shared pool on pm-AMM. The losing side pays the winners. I take no fee. If nobody can settle, anyone can void the ticket and everyone gets their money back.

**2:25.** Here are the real numbers: real people, real stakes. Test accounts and house money are left out. It is early, and this is what it honestly shows.

**2:38.** Why Solana: the rule, the money and the result are all public on one chain, and a stake costs a fraction of a cent. Why pm-AMM: the pool and the refund rule come from a market program built for outcomes, not from me.

**2:48.** Ticket. Pick a side on what happens next. You can only lose what you stake. Try it at ticket-fun dot vercel dot app. Devnet, practice money, not audited.
