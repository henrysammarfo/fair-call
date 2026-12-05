# Ticket maths

Everything here is checked against the pm-AMM source (rev d5b407b, `anchor/programs/pm_amm/src`) and the ticket_oracle program in `programs/ticket_oracle/src/lib.rs`. Unit tests live in `tests/unit/math.test.mjs` and the program's Rust tests. The localnet suite runs the real pm-AMM binary dumped from devnet.

## Collateral

New tickets are pm-AMM bet vaults collateralised with Circle's official Solana-devnet USDC (`4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`, 6 decimals). The program is collateral-agnostic: `initialize_bet_vault` takes any SPL mint and stores it on the vault (`collateral_mint`), and later commits must use that same mint. Tickets already opened with pm-AMM's mock USDC (`3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ`) keep that mint through launch, settlement and payout. Ticket never mixes the two on one vault.


## 1. Stakes and odds
A ticket is a pm-AMM **bet vault**. Before launch, people call `bet_commit` on Yes or No (minimum 1 USDC in our app, at most 250 per stake). Staking itself has **no fee**.

Launch odds are the stake ratio: `p_yes = yes_total / (yes_total + no_total)` (pm-AMM `state.rs`, BetVault notes). The app shows this in basis points: `floor(yes × 10000 / total)`. pm-AMM only launches a vault when both sides have stakes and `p_yes` is between 1% and 99%. That is why Ticket adds a **house seed of 1 USDC on each side** when it lists a ticket. The seed is disclosed on every ticket and left out of /numbers.

## 2. What a winner gets
At settlement pm-AMM freezes `payout_pool` = everything the vault holds (kept USDC + the vault's LP position redeemed on the winning side + the creator half of swap fees). `claim_bet` pays:

```
payout = floor(payout_pool × stake / winning_total)      (u128 maths)
the last winning claimer gets payout_pool − paid_out      (no dust left stuck)
```
(`state.rs` `bet_payout`). Our test `bet_payout ... no money stuck` checks over 2,000 random cases that the whole pool is paid out and nobody gets less than they staked when the pool covers the stakes.

**Before anyone trades**, the app's estimate for a new stake `s` on a side with total `S` and pot `P` is `floor((P + s) × s / (S + s))`. The unit test checks this equals `bet_payout`. Example: pot 2 (1 + 1 house seed), you add 5 on Yes: `7 × 5 / 6 = 5.833333` USDC.

**Rounding.** pm-AMM deposits `lp_bps` of the pot (capped at the favourite's share, default 50%) as liquidity and works in fixed point (`I80F48`). Redeeming that liquidity floors, so the pool can be 1 micro-unit (0.000001 USDC) below the stakes. The localnet run measured exactly this: a 3.000000 USDC pot paid 2.999999, and a 2.000000 refund paid 1.999999. Tests allow up to 5 micro-units and record the real figures.

**Outside traders.** After launch, anyone can trade the vault's pool on pm-AMM. Traders pay pm-AMM's 2% swap fee (`swap.rs`, `SWAP_FEE_BPS = 200`); half goes to the pm-AMM DAO and half (the market creator's share) flows into the pot because the vault is the market authority. pm-AMM caps the LP share at the favourite's stake share so that, even if outside flow drains the pool's winning-side reserve, the kept USDC still covers the winning side's stakes: **a winner never gets back less than they staked** (pm-AMM design note in `state.rs`, less rounding dust). Trading can still move how much above their stake a winner gets, so the app labels its number "about".

## 3. How a result is chosen (ticket_oracle)
The vault's resolver is the ticket_oracle PDA `["resolver"]`, so only ticket_oracle can call `resolve_bet_vault`. Each vault has one Rule account, written by the admin **before the first stake** (`commit_count == 0` is checked on chain).

* **Price lane** (permissionless): the caller passes the Pyth `PriceUpdateV2` account. The program checks: owner is the Pyth receiver `rec5EKMGg6MxZYaMdyBfgwp4d5rB9T1VQH5pJv5LtFJ`; the account is the one locked in the rule; `verification_level` is Full; the feed id and exponent match the rule; `end ≤ publish_time ≤ end + max_delay` (180 s for SOL tickets). Then `YES if price > strike`, otherwise NO (ties are NO). Which price inside that 3-minute window gets used depends on when someone settles it; our keeper tries every 15 seconds. If no valid price lands in the window, nobody can resolve it and pm-AMM's permissionless `void_bet_vault` refunds everyone after the grace period (10 minutes for SOL).
* **Official lane**: only the attester key (`Fe1b…cEP`) can resolve. It must pass a non-zero 32-byte evidence hash, which is stored on chain. The server fetches the named official page at that moment and hashes `url + "\n" + body` (sha256). The page URL, the value read and the hash are shown on the ticket. Anyone can open the page and check the value. The hash only proves what our server received at that moment; live pages change, so a later fetch will usually give a different hash. **This lane trusts the attester**; the rule and the evidence are public so that a wrong call is visible.
* **Combo lane** (permissionless): reads both leg vaults. Both must be settled on chain; if either was voided, it fails with `LegVoided`, the combo can never resolve, and it voids and refunds. `YES iff leg_a = side_a AND leg_b = side_b`. Staking on a combo closes at the earlier leg's close, and the combo ends one minute after the later leg.

## 4. Time windows (pm-AMM limits)
Staking window: 60 s to 7 days. Market duration: 300 s to 30 days. A vault must launch more than 300 s before its end. So the PGL ticket can only be listed after 6 Dec 2026 06:05 UTC. SOL tickets close on the next half hour at least 40 minutes ahead and end 30 minutes later; strikes round to the nearest $0.25 of the live Pyth price, so they open near 50/50.