# Fair Call: redesign plan to the Design Standard

**App:** `/workspace/hackathons/2026-11-28/fair-call` (Next 15.5, React 19.1, Tailwind v4, motion 14.14, lucide). **Deadline:** 07:00 Africa/Accra (GMT), Sun 29 Nov 2026. **Written:** Sat 28 Nov, ~19:00 GMT.
**Updated 19:40 GMT** with 4 more references (adds the Trace Waterfall, expand-in-place referee list, squircle corners). **Read first:** `DESIGN-STANDARD.md` (§1 rules, §12 checklist). Copy code from `recipes/`. I haven't edited the Fair Call code. The builder may be changing files right now, so re-read each file before editing.

## Diagnosis: why v6/v7 read as "AI slop"
Compared side by side with the references (`refs/_faircall-v6v7.jpg` vs `refs/anuar_designx/frame-node-3s.jpg`, `refs/marcelodesignx/post-video1-sheet.jpg`, `refs/dionisselamii/post-video1-sheet.jpg`):
1. **Navy-tinted dark** (`--c-page #07090f`, `--c-card #0e121c`) plus two drifting blue/green aurora blobs (`.sky`) is exactly the generic AI palette. The refs use neutral near-black, with colour only as light on active things.
2. **Gradient-filled headline** ("Check who decided." in accent→yes gradient) is the #1 slop marker that Dionis and Viktor call out.
3. **No signature moment.** The hero is three small floating cards (market, quote, "3 of 3 agree") at the same weight, so nothing is memorable. Our product's real story (sources → 3 referees → quote check → verdict → Solana receipt) is literally Anuar's node-editor interaction, and we don't show it.
4. **Equal bordered cards everywhere** (steps, partners, KPIs on My bets). They need hierarchy through surface and one dominant number per card.
5. **Type is timid in the app:** page titles at 32px/600 with default tracking, KPI numbers at the same size as labels, and no mono meta layer.
6. **Process states are generic:** the "Deciding" step list uses spinner icons and doesn't narrate with real data. The bet button doesn't morph.
7. **Mobile:** the sticky Bet Yes/No bar is too close to the tab bar (Henry flagged this in v5). The dev "2 Issues" overlay badge shows up in screenshots.

## The signature moment: the Referee Circuit
One component, used on **Landing (hero)**, **Market detail (verdict)**, **Login (right panel)** and **Proof (header)**:

```
[Source pages ①②③] ──wire──▶ [Referee A ✓ quote] ─┐
                    ──wire──▶ [Referee B ✓ quote] ─┼──wire──▶ [VERDICT: YES · 3/3] ──wire──▶ [Solana receipt 4Xk9…p2Qa ↗]
                    ──wire──▶ [Referee C ✗ quote] ─┘
```
- Nodes = dark `surface` cards (radius 14, shadow-2). Header row: a coloured status dot + name + mono meta on the right (`Referee A · gpt`, `firecrawl · 3 pages`). Copy Anuar's node card layout from `refs/anuar_designx/frame-node-3s.jpg`.
- Wires = `GlowWire` (`recipes/connector.tsx`). Violet while working, **green for a Yes path, rose for No, amber for refund**. A dim wire means that referee's quote failed the check.
- Sequence (landing autoplay, loop every ~9s, with a replay button; on market pages it plays once from real data):
  1. The source node lists 3 page titles (Firecrawl) with fingerprints in mono.
  2. Wires draw to A, B and C with a 0.15s stagger (`delay`).
  3. Each referee card does a **scan reveal** of its quote (effects.css §8), then a "Found on page 2" pill pops in (spring).
  4. Wires from the passing referees light up toward Verdict. The Verdict node gets `.node-active` in the outcome colour, and the result word (YES / NO / REFUND) enters with blur-in + a `RollingNumber` "3/3".
  5. The last wire goes to the Solana receipt node. The hash types in letter by letter (mono), and a ↗ explorer link appears.
- Mobile: the same graph laid out **vertically** (top→bottom wires: swap x and y in the path builder). Reduced motion: final state rendered statically, no pulse.
- Build: `src/components/circuit/RefereeCircuit.tsx` (new), with props `{ sources, referees:[{name, vote, quote, found}], outcome, receipt, autoplay }`. SVG overlay with absolutely positioned HTML nodes. Measure node ports with `ResizeObserver` and recompute paths.

---

## Priority order (highest impact first; time-boxed)

### P0 (≈ 19:30–22:30): global look + the three screens judges see
**P0.1 Token swap (30 min, global, low risk).** In `src/app/globals.css`, keep the variable **names** and change only the values, so every existing class updates at once:

| var | dark → | light → |
|---|---|---|
| `--c-page` | `#08080a` | `#f4f4f2` |
| `--c-card` | `#131316` | `#ffffff` |
| `--c-raised` | `#1a1a1e` | `#ffffff` |
| `--c-well` | `#0e0e11` | `#ecece9` |
| `--c-ink` / `--c-ink-2` | `#f4f4f5` / `#c9c9cf` | `#0b0b0d` / `#2f2f35` |
| `--c-muted` | `#8b8b94` (5.5:1) | `#5f5f68` (6.3:1) |
| `--c-faint` | `#76767f` (icons only; the PriceChart axis labels move to `text-muted`) | `#75757e` |
| `--c-line` / `--c-line-2` | `rgb(255 255 255/.07)` / `.12` | `rgb(10 10 12/.07)` / `.12` |
| `--c-accent` / `-ink` | `#a3b3ff` / `#c7d0ff` | `#3b4ef5` / `#2a3bd9` |
| `--c-yes` / `--c-no` / `--c-warn` | `#34d399` / `#fb7185` / `#fbbf24` | `#047857` / `#e11d48` / `#b45309` |
| `--sh-soft` / `--sh-lift` | `--shadow-2` / `--shadow-3` from `recipes/tokens.css` | same |

Also:
- **Delete `.sky::before/::after` blobs.** Replace them with one static top light, `background: radial-gradient(60% 40% at 50% 0%, rgb(163 179 255 / .07), transparent)`, plus the `.grain` overlay (effects.css §1) on `<body>`.
- `layout.tsx`: drop Inter. Use **Geist** for both `--font-inter` and `--font-display` (keep the var names), plus Geist_Mono. `.display` tracking goes from `-0.035em` to `-0.045em`, line-height 0.98.
- Add `.eyebrow` (effects.css §15), `.node-active`, `.beam` and `.scan` to globals.
- Add `.squircle` (effects.css §16) to the mobile bet sheet, market category tiles and avatars. It's the continuous-corner rule from `refs/jaimintf`.
- Remove the `card-glow` gradient border from everything except the single active element per page.

**P0.2 Landing hero (`src/app/landing.tsx`, 75 min).**
- Headline in **solid fg, no gradient**: "Every call comes with proof." (or keep "Bet on anything." on line 1 with line 2 in `text-muted`, still solid). `clamp(44px, …, 92px)`, 600, −0.045em.
- Sub (≤ 2 lines): "Rules lock before the first bet. Three AI referees must quote the source. Every verdict is a receipt on Solana."
- CTAs: primary pill "Start with $100 practice", ghost "Watch a market settle" (scrolls to the circuit replay). Proof line in mono 12px: `LIVE ON SOLANA DEVNET · 3 REFEREES · 0 FEES`.
- Right side: **Referee Circuit, autoplay**, replacing `HeroVisual`. On mobile it stacks under the CTAs, vertical, max height 520.
- Entrance: `HeroIntro` stagger (`recipes/motion-recipes.tsx` M1).

**P0.3 Market detail (`src/app/(app)/markets/[slug]/view.tsx`, `TradePanel.tsx`, `VerdictView.tsx`, 90 min).**
- **Header:** mono eyebrow (`WEATHER · ENDS SUN 18:00 GMT`), question at 32→40px/600 −0.03em, status pill. The big number is the **Yes price** as a `RollingNumber` at 56px tabular, with the 24h delta chip next to it (Polymarket and Kalshi lead with the number).
- **Chart (`PriceChart.tsx`):** one 2px line in the current-leader colour, a 0→12% area, no grid except a dashed baseline, a crosshair with a mono value chip, and one draw-in on first view.
- **Trade panel (desktop right rail 380px, sticky; mobile = `Sheet`):**
  - Yes/No as two big segmented buttons (52px) showing price + side, with a `layoutId` highlight. Selected = solid semantic fill with dark text (`.btn-yes` / `.btn-no`).
  - Amount: a big tabular input (40px), preset chips `+$1 +$5 +$10 Max`, and a payout row "To win **$12.40**" with `RollingNumber`.
  - Submit = `MorphButton`: "Bet Yes · $5" → "Placing…" → "✓ Bet placed", then a toast with a "View receipt" link.
  - Every state: disabled with the reason ("Market closed", "Enter an amount", "Sign in to bet"), and inline errors.
- **Mobile sticky bar:** `bottom: calc(64px + env(safe-area-inset-bottom) + 8px)` above the tab bar, glass, two buttons "Yes 64¢" / "No 36¢" that open the sheet with that side preselected. Add `padding-bottom` on the page so the last content isn't covered.
- **Verdict section:** the **Referee Circuit** with real data at the top (plays once when it scrolls into view). Below it, the existing per-referee quote list restyled: the quote in a `surface-2` block, 15px non-italic fg-2 with a 2px left rule in the vote colour, and a mono `FOUND ON PAGE 2 · sha 4f2a…` line. Directly under the circuit, add a **`TraceWaterfall`** (`recipes/trace-and-expand.tsx`, from AffectUI's Trace Waterfall in `refs/maxinspo/post-video1-sheet.jpg`): one bar per step (Firecrawl read, Referee A/B/C, quote check, Solana write) with the real seconds from the verdict data. A failed quote shows a rose bar and "quote not on page". It's the honest, judge-readable proof that the referees did real work, and it is cheap (about 20 minutes). On mobile, wrap the per-referee quote list in **`ExpandCard`** (chips A B C collapsed, quotes expanded) so the page isn't a wall of text. The "Listen" button (ElevenLabs) gets the **prismatic light** (effects.css §7) while audio plays (Anuar's voice note, `refs/anuar_designx/r2125575241728663907-1-sheet.jpg`). That shows the ElevenLabs integration doing a real job.
- **Deciding state (`Deciding()`):** replace the spinner list with the circuit in "working" mode: the source node pulses, the wires draw as each real step finishes, and the narration line underneath changes text ("Reading 3 source pages…", "Referee B found a quote on page 2…"). The `TraceWaterfall` grows live behind it, with the last bar as `running`. Keep `role="status" aria-live="polite"`.

### P1 (≈ 22:30–02:00): the rest of the judge path
**P1.1 Market card + Markets list (`MarketCard.tsx`, `markets/view.tsx`, 45 min).**
- Card: mono eyebrow (category · time left) → question 16/600, 3-line clamp → sparkline → footer with **Yes price big (24px tabular)** on the left and No price + volume in mono 12 on the right. Spotlight hover (effects.css §4 + `spotlight.ts`), no lift. A settled card shows the outcome word in its colour and a small ✓ "receipt" chip.
- List: sticky filter bar under the nav with `Segmented` (Open / Deciding / Settled), a search input (44px, surface-2) and a category chip row that scrolls horizontally on mobile. Grid 1/2/3/4. Skeletons that match the card box for box (replace any spinner left on list pages; jaimintf's "skeleton, not spinner" rule).

**P1.2 My bets (`bets/page.tsx`, 40 min).**
- KPI row in Marcelo-widget style: three cards, each with **one** 40px tabular number + a 12px mono label (IN PLAY / COULD WIN / PAID BACK). "Could win" gets the yes colour. They're not three equal bordered boxes: the first is `surface-raised` and the others are plain `surface`.
- `Segmented` Active/Settled with the count badge. Rows use the `Stack` recipe. Each row has the question, side pill, stake → potential in tabular, and a time-left mono chip. Empty state: "No bets yet. Pick a market that ends today." + button.

**P1.3 Proof page (`proof/page.tsx`, 40 min).**
- Header: circuit replay of the latest settled market. Then a receipts table (desktop) / stacked cards (mobile): market, outcome, `program tx` hash middle-truncated in mono with copy + explorer ↗, the rules fingerprint, and the time. Each row can `ExpandCard` into its `TraceWaterfall`. Copy button = `MorphButton` "Copy" → "✓ Copied".
- Optional P2: a **CSS 3D ring** of the last 10 receipts (effects.css §9) above the table on desktop only.

**P1.4 Make a market (`make/view.tsx`, 40 min).**
- Big prompt card (ThinkUI/Uizze-style): a 3-line textarea at 20px, a mic button (ElevenLabs) with the prism glow while recording, and a send button. Suggestion chips below.
- "Write fair rules" result: the rule card **assembles** (fields fade in with stagger). On "Lock rules", run the `.scan` reveal, then a `.beam` border, then a lock icon snaps in with a spring, and the fingerprint hash types in. This is the "rules locked before the first bet" moment.

**P1.5 Login (`login/view.tsx`, 25 min).** A split screen: the form on the left (Google primary, email secondary, inline errors, a Pollar note in mono), and the Referee Circuit autoplaying on the right. On mobile, a 30% top band with a mini static circuit. Fix the "Sign in is not reachable" state so it's an inline banner with a retry `MorphButton`.

### P2 (≈ 02:00–04:00, only if P0/P1 pass the checklist)
- **Me page:** settings recipe (§4). Group rows in surfaces, theme toggle as `Segmented` (Dark/Light/System), danger zone last.
- **Ticker:** keep it, but move it below the nav into a 32px strip in mono 12px with bg-2 background and no border, and only render it with ≥ 5 real rows.
- **Landing below the fold:** "How it stays fair" as `PinnedSteps` (desktop) with the circuit advancing per step. Partners row = logo + one line each, fg-3, no boxes. Final CTA band = a large type CTA ("Make your first call.") on bg-2 with grain, no blobs.
- **Particle seal:** `ParticleHero` morphing sphere→disc when a verdict lands, on landing only, lazy and desktop-only. Skip it if time is short. The circuit is the signature, not this.
- **Solana Mobile:** last of all, as Henry said.

### 04:00–07:00: freeze UI and run the checklist
- 04:00 **UI freeze.** Run the §12 screenshot matrix for `/`, `/markets`, `/markets/[settled]`, `/markets/[open]`, `/make`, `/bets`, `/proof`, `/me`, `/login` at 375/768/1440 + 200%, in dark and light (save to `design/shots/v8/`). Compare each against the refs named above and fix only regressions.
- Check reduced motion (Playwright `reducedMotion:'reduce'`), confirm no console errors, and make sure the screenshots don't show the dev overlay (use `next build && next start` for the shots).
- Leave ≥ 90 min for the deploy, the demo video and the submission (devnet SOL is still the blocker for the $5,000 track).

---

## File map
| Change | Files |
|---|---|
| Tokens, grain, effects | `src/app/globals.css`, `src/app/layout.tsx` (fonts) |
| New components | `src/components/circuit/RefereeCircuit.tsx`, `GlowWire.tsx` (from `recipes/connector.tsx`), `src/components/motion.tsx` (from `recipes/motion-recipes.tsx`: MotionRoot, MorphButton, Segmented, RollingNumber, Stack, Sheet), `src/components/TraceWaterfall.tsx` + `ExpandCard` (from `recipes/trace-and-expand.tsx`; also copy the `.trace*` and `.squircle` rules from `recipes/effects.css`) |
| Providers | wrap in `MotionRoot` in `src/components/Providers.tsx` |
| Landing | `src/app/landing.tsx` (replace `HeroVisual`, restyle sections) |
| Market | `src/app/(app)/markets/[slug]/view.tsx`, `src/components/market/{TradePanel,VerdictView,PriceChart,RuleCardView}.tsx`, `src/components/Sheet.tsx` (swap in the Sheet recipe or vaul) |
| Lists | `src/components/MarketCard.tsx`, `src/app/(app)/markets/view.tsx`, `src/app/(app)/bets/page.tsx` |
| Shell | `src/components/AppShell.tsx` (tab bar `layoutId` pill, glass, safe area; desktop top bar), `src/components/Ticker.tsx` |
| Other pages | `make/view.tsx`, `proof/page.tsx`, `me/view.tsx`, `login/view.tsx`, `not-found.tsx`, `error.tsx` (empty/error recipes) |

## Acceptance criteria
- The Referee Circuit is visible above the fold on `/` (desktop and mobile) and on every settled market page, and it shows the real quote-check result.
- No gradient text, no `.sky` blobs and no navy backgrounds remain (`rg "bg-clip-text|text-transparent|\.sky"` returns nothing relevant).
- Every settled market page shows the Referee Circuit **and** a Trace Waterfall with real timings.
- Bet flow: select a side → amount → morphing submit → toast with a receipt link, with every state reachable, at 375 and 1440.
- The §12 checklist is pasted into the final report with the v8 screenshot paths.
