# Testing Ticket

**Ticket has not been audited.** Nobody outside this project has reviewed `ticket_oracle`. pm-AMM, the market program it plugs into, says in its own docs that it has had **no third-party audit**. Ticket runs on Solana **devnet only**, with practice USDC that has no cash value. Do not put real money near it.

Last full run: 5 December 2026 (Accra, UTC+0).

## Summary

| Layer | What runs | Result |
|---|---|---|
| Program unit tests (Rust) | `cargo test --lib` in `programs/ticket_oracle` | **6 / 6 pass** |
| Program on a local validator | `tests/localnet.test.cjs`: real pm-AMM binary dumped from devnet + our program, real USDC flows | **37 / 37 pass** (`localnet-results.json`) |
| App unit + API tests | `npm test` (`tests/unit/*.test.mjs`, run against a production build) | **17 / 17 pass** |
| Live devnet flow | real stakes through the UI and the API on devnet tickets | passes, see below |
| Load | autocannon on a production build talking to Neon and Helius devnet | 0 errors, see below |
| Mobile and desktop | Playwright at 390×844 (iPhone 14), 375, 768, 1440, and 200% zoom, dark and light | no sideways scroll on any page (`report.json`) |
| Dependency audit | `npm audit --omit=dev`, `cargo audit` | known issues listed below, none fixable without breaking upgrades |
| Deployed program | `solana program dump` vs local `target/deploy/ticket_oracle.so` | **same bytes** (sha256 `b4a5e3f1ae5ee50c…`, rest of the account is zero padding) |

## 1. Program tests on a local validator (37)
These run the real pm-AMM Bet Vault v2 program (`GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y`, dumped from devnet) next to `ticket_oracle`, with fake Pyth accounts written in the exact `PriceUpdateV2` layout.

| # | Test | Result |
|---|---|---|
| 1 | init_config cannot run twice | PASS |
| 2 | set_attester by non-admin rejected | PASS |
| 3 | create rule by non-admin rejected | PASS |
| 4 | rule on a vault with another resolver rejected | PASS |
| 5 | rule after first stake rejected (rules lock before money) | PASS |
| 6 | price delay below 10 s rejected | PASS |
| 7 | combo rule on an already-ruled vault rejected | PASS |
| 8 | combo with the same leg twice rejected | PASS |
| 9 | combo ending before a leg rejected | PASS |
| 10 | combo side outside 1..2 rejected | PASS |
| 11 | rule account stores locked strike, feed and hash | PASS |
| 12 | price resolve before market end rejected | PASS |
| 13 | price account not locked in the rule rejected | PASS |
| 14 | price resolve fails closed: partial | PASS |
| 15 | price resolve fails closed: late | PASS |
| 16 | price resolve fails closed: early | PASS |
| 17 | price resolve fails closed: wrongfeed | PASS |
| 18 | price resolve fails closed: fakeowner | PASS |
| 19 | price resolve fails closed: expo | PASS |
| 20 | price crank on an official rule rejected | PASS |
| 21 | market from another vault rejected | PASS |
| 22 | second resolve rejected | PASS |
| 23 | price above strike settles YES (permissionless crank) | PASS |
| 24 | price below strike settles NO | PASS |
| 25 | official resolve by non-attester rejected | PASS |
| 26 | official resolve without evidence hash rejected | PASS |
| 27 | official resolve stores the evidence hash on chain | PASS |
| 28 | combo before legs settle rejected | PASS |
| 29 | combo legs passed in the wrong order rejected | PASS |
| 30 | combo: both legs hit -> YES | PASS |
| 31 | combo: one leg misses -> NO | PASS |
| 32 | winner claims the whole pot (2 + 1 stake, no trades), less <=5 micro rounding | PASS |
| 33 | loser gets nothing | PASS |
| 34 | combo winner claims the combo pot, less <=5 micro rounding | PASS |
| 35 | combo with a voided leg refuses to resolve | PASS |
| 36 | voided combo refunds every stake in full | PASS |
| 37 | a price ticket with no valid price voids and refunds | PASS |

**Rounding we measured.** pm-AMM floors its fixed-point maths, so payouts can be 1 micro-unit (0.000001 USDC) short: a 3.000000 USDC pot paid 2.999999, and a 2.000000 refund paid 1.999999. Tests allow 5 micro-units at most. See `docs/TICKET-MATHS.md`.

## 2. App and API tests (17)
`tests/unit/math.test.mjs` (7) checks the payout and odds maths against pm-AMM's formula over 2,000 random cases (whole pool paid out, nobody below their stake when the pool covers it), the strict price rule, the combo truth table and the SOL time slots.

`tests/unit/api.test.mjs` (10) runs against the real server and database:
* every money route needs a session; unknown tickets give 404
* admin and keeper routes refuse calls without their secret
* cross-origin POSTs get 403
* wallet sign-in: a forged signature is refused, a used nonce cannot be replayed, a real ed25519 signature signs in
* "sign out everywhere" kills every session for that user
* stake input is validated (side, amount, min and max)
* `/api/numbers` works and leaves test accounts out
* security headers are present (`X-Frame-Options: DENY`, `nosniff`, no `X-Powered-By`)

## 3. Live on devnet
* Seven tickets listed on devnet, each a real pm-AMM bet vault with a rule locked by `ticket_oracle` before the first stake.
* A real stake from the UI: $10 of practice USDC on Yes for "Fed cuts rates on 9 Dec", in 3 taps after opening the ticket, 7.1 s from tap to confirmed (Playwright script kept outside the repo with the screenshots).
* A real stake through the API on a SOL price ticket.
* A keeper on our machine calls `/api/keeper` every 15 s to list the next SOL ticket, launch vaults when staking closes, and crank price results. Vercel's free cron only runs once a day, so it is a backstop.

## 4. Load (production build, local machine, Neon + Helius devnet)
| Endpoint | Requests/s | p99 | Errors |
|---|---|---|---|
| `GET /api/tickets` | 444 | 843 ms | 0 |
| `GET /api/tickets/fed-cuts-dec-9` | 631 | 286 ms | 0 |
| `GET /now` (page) | 227 | 398 ms | 0 |
| `POST /api/auth/wallet/nonce` (burst) | — | — | rate limit held: 32 of 5,870 got through in the window |

The rate limiter counts in Postgres. Under a heavy burst it can let about 2 extra requests through per window, because concurrent inserts do not see each other right away. That is acceptable for a demo; a production version would use a single counter row or Redis.

## 5. Security notes
* Sessions: `ticket_session` cookie, HttpOnly, SameSite=Lax, Secure in production, stored server side so sign-out works everywhere. No important state in localStorage.
* Managed wallets: keys are encrypted with AES-256-GCM before they are stored.
* Rules are written on chain before the first stake (checked by the program, test 5) and hashed; price results are permissionless and checked against Pyth's owner, feed, exponent, verification level and time window.
* **Official results trust one key (the attester).** The program records an evidence hash, but it cannot check a government website. This is the biggest trust assumption in Ticket.
* `npm audit --omit=dev`: 7 high, 8 moderate, 0 critical. All come through `@solana/web3.js`, `@solana/spl-token` (`bigint-buffer`), `@coral-xyz/anchor`, and `next` → `postcss`. The suggested fixes are breaking (for example Next 16), so they are left as they are and listed here.
* `cargo audit`: RUSTSEC-2026-0620 in `curve25519-dalek 4.1.3` (a bug in the AVX-512 backend, which does not exist on Solana's on-chain VM; it pulls in through `solana-program`) and `bincode` flagged as unmaintained. Clippy shows style warnings only; the source is kept identical to the deployed binary.

## 6. Not tested yet
* An independent audit (none).
* Outside traders swapping on a launched vault before settlement on devnet (covered by pm-AMM's own tests, not ours).
* A full official-lane settlement on devnet (the first official results are on 9 and 10 December). The localnet tests cover the code path.
