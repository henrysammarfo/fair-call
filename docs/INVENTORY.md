# What Ticket lists (5 Dec 2026)

| Ticket | Lane | Staking closes (UTC) | Result at (UTC) | Source |
|---|---|---|---|---|
| Fed cuts rates on 9 Dec | official | 9 Dec 18:00 | 9 Dec 19:00 (FOMC statement 2 pm ET) | federalreserve.gov FOMC calendar/statement |
| US CPI (Nov) above 0.2% m/m | official | 10 Dec 12:30 | 10 Dec 13:30 (BLS release) | bls.gov/cpi |
| USD/ARS above 1,630 on 10 Dec | official | 9 Dec 21:00 | 10 Dec 21:00 | BCRA API `estadisticascambiarias/v1.0/Cotizaciones/USD` (1,621 on 4 Dec) |
| USD/TRY above 51.00 on 11 Dec | official | 10 Dec 12:00 | 11 Dec 13:00 | TCMB `kurlar/today.xml`, ForexSelling (50.8999 on 4 Dec) |
| CS2 Major final goes 5 maps | official | 13 Dec 06:00 | 13 Dec 20:00 | pglesports.com event page (listable after 6 Dec 06:05) |
| SOL above $X at HH:MM | price | every half hour | +30 min | Pyth SOL/USD push account `7UVimffxr9ow1uXYxsr4LHAcV58mLzhmwaeKvJ1pjLiE` |
| Fed cuts + CPI 0.2% or less | combo | 9 Dec 18:00 | after both legs | the two legs |
| CPI above 0.2% + peso above 1,630 | combo | 9 Dec 21:00 | after both legs | the two legs |

People can also make their own two-leg combos (3 a day).

## Not listed, and why
* **Fortnite Cash Cups (8, 13, 14, 15 Dec)**: @FNCompetitive confirmed the dates on 1 Dec, but Epic's December event pages (fortnite.com/competitive/events/<id>) were not published when we checked, so there is no official page to lock in a rule yet.
* **PPI (15 Dec)**: optional in the plan; not listed yet.
* **USD/MXN and USD/INR**: no Pyth push feed on devnet (INR is stale), and no free official source we could verify and hash the same way. Dropped rather than guessed.
* **Pyth Hermes / Benchmarks** need an API key (401 without one), so price tickets read the on-chain push account only.
