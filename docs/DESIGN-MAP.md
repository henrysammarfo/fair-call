# Ticket design map

Ticket keeps the Fair Call shell (same type, spacing, motion, glass bars and dark default) and adds a ticket-stub language. Every page below names the reference it follows. Reference captures live in `design/refs/` (Kalshi, Polymarket, Myriad, Limitless, Arc, Mercury, Phantom, Family). Henry's X designer references (Anuar, csaba_kissi, beUI and the rest) are listed in the team design standard.

| Page | Reference | What we took | What we left out |
|---|---|---|---|
| Brand mark | Henry's pick, **Option B "Punch T"** (5 Dec 2026) | A T whose bar is an admit-one ticket with notches and whose stem drops a lit stub; glass tile, custom drawn | Stock icons, check-mark AI logos |
| Home (`/`) | Arc and csaba_kissi hero layouts; Anuar "ticket issued" cards | One sentence hero, two pills, real live tickets fanned as solid stubs under the hero | Fake numbers: the stubs are read from the database |
| Now (`/now`) | Polymarket and Kalshi card grids; Fair Call "Jiro" cards | Question first, big "% on Yes", a split bar, two soft Yes/No buttons, a perforation with side notches | Order books, tickers, red/green noise |
| Ticket detail (`/now/[slug]`) | beUI detail layouts; Kalshi rules section | Two columns on desktop, the locked rule as a card with the source link, the vault and rule on Solana explorer | Jargon (shares, liquidity) in the main view |
| Stake sheet | iOS sheets; Anuar "ticket issued" | Pick side, amount chips, one confirm; a solid printed stub as the success state | More than four taps |
| Tickets (`/tickets`) | Anuar wallet passes | Each stake as a stub with its status (open, won, lost, refunded) and the payout or refund receipt link; collecting happens on the ticket page | Lists of transaction hashes |
| New (`/new`) | Filmagic step builder | Two legs picked from open tickets, each with a side, then one button makes the combo | Free-text questions (cut on purpose) |
| Account (`/account`) | Anuar bento grids; Phantom wallet home | Profile, one big balance, theme, sign out and sign out everywhere | Seed phrases, token lists |
| Sign in (`/login`) | Arc / csaba_kissi sign-in cards | Two choices: email (no wallet needed) or Solflare | Wallet-picker walls |
| Tab bar | Kalshi mobile and iOS | Four tabs: Now, Tickets, New, Account; glass bar, active pill | More than five tabs |

Checked at 390×844 (iPhone 14), 375, 768, 1440 and 200% zoom, dark and light. Screenshots: `/workspace/shots/ticket-v2/` on the build machine.
