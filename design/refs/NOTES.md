# Fair Call design references (captured 28 Nov 2026, Accra time)

Screens were captured with headless Chrome at 1440x900 and 390x844 (`*-desk.png`, `*-mob.png`).
Land-book returned a bot check page and Godly refused the headless fetch, so neither is in the board.
Older team references reused: Pocket motion spec (`/workspace/pocket-mockups/research/motion-spec.md`, every value sourced)
and the team design rules (`/workspace/agent-bible/DESIGN-RULES.md`).

## What we take, page by page

| Our page / section | Reference | What we copy | What we avoid |
|---|---|---|---|
| Landing hero | Mercury (calm sky photo, one centred line, one email field), Phantom (soft gradient card, single pill button) | One sentence hero, a soft sky gradient instead of a photo, one main button, generous white space | Dark heavy hero, more than one main button |
| Landing "how it works" | Family (playful but tidy cards, big rounded corners) | 3 rounded cards with a small icon each | Mascots and stickers (wrong tone for money) |
| Markets list | Kalshi and Polymarket (question, percent chance, two Yes/No chips, volume line) | Question first, "62 in 100 say yes" big, two soft chips, tiny meta row | Dense tickers, many colours, live red/green noise |
| Market card on phone | Myriad mobile (image card, chance bar, Yes and No buttons full width) | Chance bar under the question, full width buy buttons | Dark theme with neon |
| Market detail | Polymarket detail (chart left, buy panel right on desktop) | Two columns on desktop, buy panel sticks; one column on phone with a bottom sheet to buy | Order book, jargon (shares, liquidity) |
| Rule Card (our own) | Kalshi rules section, Mercury forms | A white card with "Yes means", "No means", "Sources", "Deadline", a green "Rules locked" seal | Legal wall of text |
| Proof page | Mercury statements (calm lists with clear status pills) | Timeline: rules locked, deadline, sources read, three referee answers, verdict, receipt links | Raw hashes in the main view (they sit behind "Show the record") |
| Me / money | Phantom and Family wallet home (one big balance, two actions) | One balance, "Add money" and "Cash out" | Token lists, addresses up front |
| Tab bar | Kalshi mobile and iOS | 5 tabs, glass bar, active pill | More than 5 tabs |

## Look ("feels like clouds")
- Background: very light sky (#F5F8FD) with two slow drifting blurred white and pale blue blobs. Cards are white with a soft two layer shadow and 24 px corners.
- Colours: ink #0E1729, muted #5B6B86, one accent "sky blue" #3D6BF5. Yes and No use soft tints only (#E8F7F0 with ink #0B7A55, #FDECEC with ink #B42318). Nothing else.
- Type: Inter for everything, tabular numbers for prices; one display size for headlines with tight tracking.
- Motion (Pocket motion spec values): press scale 0.97 over 160 ms ease out; page enter 12 px rise plus fade 280 ms; sheets 500 ms cubic-bezier(0.32,0.72,0,1); skeleton shimmer 2 s linear; numbers roll on change. Reduced motion swaps movement for a 150 ms fade.
