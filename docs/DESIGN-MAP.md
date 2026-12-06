# Ticket design map

**Rule (Henry, 5 Dec 2026): Ticket uses Fair Call's UI and UX exactly.** Only the name, the logo (Punch T), the copy, the data and the page mapping change. Fair Call's look comes from commit `25b6ddb` of `henrysammarfo/fair-call`, and its own sections name the designer reference each one follows. Ticket keeps all of it:

- the same fonts, colours, per-page palettes (`refFor`), components, motion (Lenis, motion/react) and the TideShader hero;
- the same custom icon set (`src/components/icons`, which is identical to Fair Call's file);
- the same cards, sheets, toasts, loaders, empty states, footer and legal pages.

Nothing on this list was redesigned.

| Ticket page | Fair Call template it reuses (unchanged layout) | What changed |
|---|---|---|
| Home `/` | `LandingV10`: TideHero, MarketsViktor, HowKinetics, ProofBoard, FairMotion, BuiltLibraries, FaqThink, CtaWatermelon, FooterGrainient | Copy. Live ticket data in place of Fair Call's example market. Step names: Pick, Lock, Stake, Read, Settle, Receipt. Built-on logos: Solana, Pollar, Neon, Vercel, Solflare (official marks in one colour) |
| Now `/now` | Markets list (`r-jiro`): hero card with three feature tiles, Open/Deciding/Settled tabs, search, category chips, MarketTicket cards | Tabs read Open/Waiting/Settled. Chips are Crypto, Prints, Rates, Esports and Combo, mapped onto Fair Call's painted category art. The third tile reads "Named source" (globe) in place of "3 referees" |
| Ticket `/now/[slug]` | Market page (`r-beui`): art hero, aside TradePanel, RuleCardView, phone Yes/No bar opening the Sheet | The chart card shows the pot on Yes with a split bar (there is no price history). Adds a legs card for combos and an "On Solana" receipts card |
| Stake | Fair Call `TradePanel` in the Sheet and the aside | Logic calls Ticket's stake API, or a Solflare signature. Chips $1, $2, $5 and Max. Default $1, so a $5 practice balance can cover several small stakes. Adds a risk line |
| Tickets `/tickets` | My bets page (`r-60`) | Rows come from Ticket stakes. Collect works for managed wallets and Solflare |
| New `/new` | Make page (`r-film`): film-aura intro, `mk-card` approval card with labelled cells, Cancel and Approve-and-lock buttons, lock progress | The chat is replaced by two leg pickers built in the same `mk-card`/`mk-cell` style |
| Numbers `/numbers` | Proof page (`r-gh`, GitHub repository layout) | Lists finished tickets and their receipts. The README card shows live counts |
| Account `/account` | Me page (`r-anuar` bento) | Balance tile shows practice USDC only. Wallet tile shows the Ticket wallet or Solflare. Practice money sheet. Sign out everywhere |
| Sign in, How it works, About, Legal | Fair Call's pages | Copy. Official Solflare app icon on the Solflare button |
| Tab bar | Fair Call glass tab bar | Four tabs (Now, Tickets, New, Account). Numbers moved to the side drawer |

Comparisons against Fair Call are in `/workspace/shots/ticket-v3/compare/` on the build machine.
