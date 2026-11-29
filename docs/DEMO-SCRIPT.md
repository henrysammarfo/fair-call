# Fair Call demo script (target 2:45, hard stop before 3:00)

**Status:** the recorded video is **1:49**, payoff first, with an ElevenLabs voiceover, showing the two token build (USDC Circle devnet and FCALL). It is live at https://faircall-app.vercel.app/demo/fair-call-demo.mp4. The script below is the original long plan, kept for reference.

Record on the live site, https://faircall-app.vercel.app. Use one laptop browser and one phone-sized window (Chrome device mode, 390 px wide). Turn system sound on for the spoken verdict. Before you record:

- one settled market and one refunded market already exist (seeded on devnet);
- one open market has a few bets.

| Time | Screen | Say (plain, your own words are fine) |
|---|---|---|
| 0:00 to 0:15 | Home page, laptop | "Prediction markets have a trust problem. This year Polymarket traders sued, saying rules changed after they bet. Fair Call fixes who decides. I'm Henry, a student in Accra." |
| 0:15 to 0:35 | Scroll to **Open right now**, click a market. Point at the ticker and odds. | "Anyone can bet on anything on Solana devnet, in USDC (Circle devnet) or our own FCALL token. No wallet, no seed words: you sign in with Google through Pollar, get 2 USDC, and press Get for 100 free FCALL." |
| 0:35 to 1:05 | **Make** tab: press the mic and say "Will Bitcoin trade above 50,000 dollars on CoinGecko in 5 minutes?" (ElevenLabs turns it into text), or type it and press send. The referee answers live, then the **Market rules** card arrives: Yes means, No means, sources, If unclear. Press **Approve and lock**, then point at the fingerprint and **Receipt**. | "I ask in plain words. The referee answers live and writes the rules first: what counts as Yes, what counts as No, which page decides it, and if it's unclear, everyone gets refunded. I approve, and their fingerprint goes into our own Solana program before anyone can bet." |
| 1:05 to 1:25 | Phone window: open the market, **Bet Yes**, the ticket slides up, press **Bet 1 USDC on Yes**, success animation. | "Betting is one tap. Every bet is a real devnet transaction into the market's vault. We pay the fees." |
| 1:25 to 2:05 | Laptop: open the **settled** market. Show the three referee cards with their quotes and **Found on page**. Press **Listen**. | "After the deadline, Firecrawl reads only the page named in the rules, never the open web. Three different AI referees answer on their own, and a vote only counts if its quote really is on the page. Two must agree." (Let the voice play: answer, reason, the quote.) |
| 2:05 to 2:25 | Press **Verdict saved in our program**. Explorer shows the market account. | "The verdict lives in our program on Solana: the outcome, how many referees agreed, and fingerprints of the pages and of every AI answer. Anyone can check them." |
| 2:25 to 2:45 | Open the **refunded** market. Show "No clear answer, so everyone got their money back" and **My bets** showing the refund. | "And when the sources don't settle it, nobody wins. The program sends every stake back. That's the promise: rules first, proof always, and unclear means refund. Fair Call." |
| 2:45 | Stop. | |

## Backup if something is slow

- If the referees take more than 15 seconds live, cut to the already-settled market. Don't wait on camera.
- If Pollar sign-in is slow, start the recording already signed in.

## Checks before uploading

- Length under 3:00.
- The token name (USDC Circle devnet or FCALL) and "devnet" are said out loud once and visible on screen.
- No keys, emails or tokens visible in the address bar or dev tools.
