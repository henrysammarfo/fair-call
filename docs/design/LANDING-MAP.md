# Fair Call v10: every surface copies one reference

Henry's rule (20:40): Hero C stays. Every other landing section, every marketing page and every app page
looks different from the others and copies ONE reference from `/workspace/design-standard/refs`, literally,
with only the content changed. Captures used are the `site-*-fold.png` / `site-*-scroll*.png` frames.

## Landing (`/`, `src/components/v10/Landing.tsx`)

| # | Section | Reference copied | Capture | What was copied |
|---|---------|------------------|---------|-----------------|
| 1 | Hero (unchanged, Henry's pick C) | Himanshu, Scrolltide | `himanshubuildss/site-fold.png` | Full-bleed tide shader, centred editorial type, glass eyebrow, white + glass pills, glass market card. Still painting on low-power phones and reduced motion. |
| 2 | Live markets | Viktor Oddy, motionsites | `viktoroddy/site-fold.png` | Neon pink glowing caps headline over a glowing grid, white pill CTA, segmented "Featured/Popular/Recent" pill, category chip rail with arrow, sort pill, 4-up image-first cards with title + tag under the image. |
| 3 | How it works | Csaba Kissi, Kinetics | `csaba_kissi/site-kinetics-fold.png` | Framed charcoal app with left sidebar (two highlighted pills + list), `// MONO` orange kicker, wide heavy caps headline with orange words, orange tagline, orange pill, search box with `/` key, 3x2 effect tiles with mono labels, orange-ruled mono note, bottom waitlist bar. |
| 4 | Proof and timing chart | maxinspo, BoardUI | `maxinspo/site-boardui-fold.png` | White page with blurred colour streaks, small pill, big two-line title with dotted underline word, blue + outline buttons, tech version row, row of grey dashboard widgets: profile rows, bar chart (teal), score ring (blue to pink), ring calendar. |
| 5 | Why it is fair | wasimships, Motion | `wasimships/site-motion-fold.png` | Pure black, particle globe (with the Tally bars drawn in particles), green mono tag, title lower-left, command box with copy + yellow mono CTA lower-right, full-width green promo bar. |
| 6 | Built on | maxinspo, Libraries.dev | `maxinspo/site-libraries-fold.png` | Charcoal page, floating recessed icon tiles around a centred count pill + title, grey + blue buttons, "used by" grey wordmark row. Real partners only. |
| 7 | FAQ | Dionis Selami, ThinkUI | `dionisselamii/site-thinkui-scroll3.png` | Mono stats strip with hairline cells + "measured, not projected" line, large two-line title, rose-tinted glass cards with icon, title, body and a MONO_CAPS footer key. |
| 8 | Final CTA | maxinspo, Watermelon UI | `maxinspo/site-watermelon-fold.png` | #121212 framed column with crosshair corners, lime outlined mono tag, title with lime word, mono sub, square lime + dark buttons, "trusted by" mono + stat chips, tilted screenshots at the sides. |
| 9 | Footer | Marcelo, Grainient | `marcelodesignx/site-grainient-scroll3.png` | Black, three "Featured" gradient-image collection cards with title + description, lime pill CTA; then link columns, program address and devnet note. |

## Marketing pages

| Page | Reference | Capture | What was copied |
|------|-----------|---------|-----------------|
| `/how-it-works` | Jaimin, appllama (10-designs method) | `jaimintf/site-fold.png`, `site-scroll1.png` | Black field of floating tilted app tiles, emblem in a glass dish, two-line title with a cream accent word, cream + dark glass pills; then "screen by screen" index: big left title, hairline, search field, counted chips, "N items · row view", row list. |
| `/about` | Marcelo, MDX studio | `marcelodesignx/site-mdx-fold.png`, `site-mdx-scroll1.png` | Pale grey stage, glowing orange particle orb, heavy + light two-line title bottom-left, dark pill CTA with orange arrow, right blurb with outline tags, minimal top bar with underlined link + two-line menu. |

## App pages (the shell takes each page's palette via `refFor()` in `AppShell.tsx`)

| Page | Reference | Capture | What was copied |
|------|-----------|---------|-----------------|
| `/markets` | wasimships, Jiro Build | `wasimships/site-jiro-fold.png` | Framed dark hero panel, mono kicker chip, two-line title with italic violet word, arrow steps line, violet + dark buttons, "building with" logo row, glowing offer card (red tilted badge, big price, checklist, white pill with black arrow), violet-ringed Featured/Newest/Free tabs, template cards (title + kind on top, screenshot below). |
| `/markets/[slug]` (+ bet ticket) | maxinspo, beUI Pro | `maxinspo/site-beui-fold.png` | Copper gradient hero stage, pill kicker, two-tone title, avatar stack line, frosted "CLI / Agent / Source" panel on the right, here holding the bet ticket. |
| `/bets` | Benjamin, 60fps | `benjaminuix/site-60fps-fold.png` | Off-white page, giant pale condensed wordmark, thin nav line with superscript counts and centre logo tile, centred tagline with sparkle, image tiles with labels as filters, white cards with "#id · brand" meta strip. |
| `/proof` | GitHub repo page (woodxbt anidoodle capture) | `woodxbt/site-anidoodle-fold.png` | Breadcrumb + Public badge, tab bar with counters and orange underline, branch + search toolbar, latest-commit bar, file-list table with folder icons, README card (holds the Referee Circuit), About sidebar with blue topic chips. Rows still expand to the timing chart. |
| `/make` | Benjamin, Filmagic | `benjaminuix/site-filmagic-fold.png` | Violet aurora stage in a rounded frame, "New" pill, huge two-line grey gradient title, prompt box overlapping the stage edge with violet action, "Try" chips, colour-dot row label. |
| `/login` | Csaba Kissi, Arc (uiarc) | `csaba_kissi/site-uiarc-fold.png` | White page, grouped pill nav, huge rounded card with pastel corner mists, centred two-line title, dark + outline buttons, small proof line. |
| `/me` | Anuar Diusembaev | `anuar_designx/site-fold.png` | Left dash index, floating identity pill (name, city time, green action), near-black bento: tall profile tile, "WHO AM I" tile (balance), "BASED IN" map tile (Pollar wallet), "TOOLS" icon grid (money actions), "EXPERIENCE" tile with white + dark pills. |

## Icons
`src/components/icons/index.tsx`: one custom set built from the Tally mark: 24 grid, 1.9 stroke, pill caps,
corner radius ~0.28 of the shape, duotone with ONE lit part (the Tally cap) and a soft glow; `IconTile` is the
glass tile the references use (Anuar tools grid, Libraries tiles, Kinetics tiles). It replaces lucide everywhere.
Sheet: `/workspace/shots/v10/icons.png`.

## Brand
Tally mark everywhere: `src/app/icon.svg` (favicon), `apple-icon.tsx`, `opengraph-image.tsx`, header, footer.

## v11 (phone pass, drawer, light theme)

Desktop sections are unchanged from v10. Phones get their own layouts:

| Surface | Phone treatment (390x844) |
|---|---|
| Hero (Tide C) | Same shader and headline (44px), a short sub line, 2 CTAs in one row, then a **live bet ticket** from the first open market (copper-glass, like the market page) and three glass proof tiles. The wide settled card shows from `sm` up only. |
| Live right now | Full-width status tabs, snap carousel of `MarketTicket`s (86% wide), "See every market" pill. |
| How it works (Kinetics) | Panel header with the Tally mark (the sidebar is desktop only). |
| FAQ (Think) | Accordion with glass icon tiles; the card grid shows from `sm` up. |
| CTA (Watermelon) | Two tilted mini tickets under the buttons. |
| Footer (Grainient) | Collection cards become a snap carousel. |
| /markets | Copper stage hero (`PhoneHero`), neutral glass tabs, `MarketTicket` list. Jiro hero and cards from `sm` up. |
| /bets | Three equal stat tiles (tabular numbers), Markets/Proof pills, equal filter tiles. |
| /make | Tide aurora (copper + blue) instead of violet, Tally kicker, ruled question sheet, example questions as topic rows with icon tiles. |
| /proof | Rows wrap to two lines on phones instead of truncating. |

Shared: `SideDrawer` (glass, slides in from the right; App, Learn, Look switch, CTA) replaces the dropdown on the landing, /how-it-works, /about, /login and the app header on phones.
Light theme: `src/styles/light.css` (tokens + reference tiles) and `src/styles/light-auto.css`, generated by `tools/gen-light.py` from the hard-coded colours in `.ref-dark` surfaces. Anything inside `.on-art` (shader hero, copper stages, painted market art) keeps its paint and the dark token set.
Logo: one `<LogoDefs/>` in the root layout holds the mark's gradients, so every `LogoMark` renders the same on server and client and inside a closed drawer.
