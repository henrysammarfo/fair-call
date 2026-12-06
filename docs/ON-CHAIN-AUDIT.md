# What is on chain, what is not (audit of 6 Dec 2026)

Rule: money, stakes, results and payouts come from Solana. Our database is an index and a cache. This page lists every piece of state, who can change it, and how you can check it. Check it yourself: `node scripts/verify-onchain.mjs https://ticket-fun.vercel.app` (reads `/api/proof`, then checks every stake transaction and every pool total on Solana devnet).

| State | Where it lives | Can our server change it? | How to check |
|---|---|---|---|
| Practice balances | Solana token accounts (Circle devnet USDC) | No. `/api/me` reads the balance from chain | Explorer, wallet address on Account |
| Practice grants ($5 once) | A Solana transfer from the Ticket treasury. The "once per account" flag is **database only** | The flag, yes (so a fake account could ask twice) | `money_moves` sigs; treasury history on Explorer. Limit: devnet money with no value |
| Ticket rule | Hash written on chain by `ticket_oracle` before the first stake; the program refuses to write after anyone has staked | Rule text is stored in our DB; the **hash cannot change**. A text edit would not match the hash | `sha256(rule text)` equals the Locked rule account |
| Ticket listing (pool, close time, resolver) | pm-AMM bet vault + rule account on chain | The "hidden" flag (visibility only) | Explorer links on every ticket |
| Stakes | pm-AMM positions on chain. Our `stakes` table is an index | A fake row could be inserted by us | `/api/proof` lists every row with its signature; `verify-onchain.mjs` checks each exists and that pool totals equal the rows |
| Price results (SOL) | Anyone can settle by reading Pyth on chain; the program checks owner, feed, exponent, verification level and time window | No | The settle transaction on the ticket |
| Official results (Fed, CPI, rates, CS2) | On chain, written by the attester key with an evidence hash | **We choose the result.** This is the biggest trust assumption | Evidence URL, value read and proof code shown on the ticket; wrong calls are public |
| Combos | Settle from two leg results on chain | No | Both leg tickets |
| Payouts and refunds | pm-AMM claim and void on chain. No-wallet accounts: the server signs with that account's own wallet key | For no-wallet accounts the key is held by us (encrypted) | Solflare accounts hold their own keys. Payout signatures are on the ticket |
| Participant counts and "real people" | Counted from our `stakes` table, excluding accounts flagged as tests | The test flag is ours | `/api/proof` shows every stake with its wallet and a `test` label |
| Sessions, emails, avatars | Database | Yes | Not money; not on chain by design |
| AI chat | Not built | n/a | n/a |

## What we moved or added in this pass
* Counts and traction are now derived only from real (non-test, non-house) stakes, and the full list of stakes is public at `/api/proof`.
* `scripts/verify-onchain.mjs` reconciles our database against Solana so a reviewer does not have to trust the numbers page.
* Test accounts no longer draw practice money from the treasury (each test run had cost $5).
* Every open ticket is on Circle devnet USDC; old pm-AMM mUSDC tickets are hidden from lists but still pay their stakers.

## What cannot be on chain before the deadline, and why
1. **Fed, CPI, FX and CS2 results.** There is no on-chain feed for them on devnet. We store the evidence hash on chain and show the page, and say plainly that you trust the attester.
2. **The once-per-account grant flag.** Stopping fake accounts needs identity, which is out of scope for devnet play money.
3. **No-wallet accounts' keys.** Making them non-custodial needs a wallet. Solflare is the non-custodial path.
4. **Rule text.** Only its hash fits the program's rule account; the text is public and checkable against the hash.
