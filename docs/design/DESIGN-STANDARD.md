# Design Standard: Henry's bar for every UI

**Owner:** Henry Sam Marfo. **Applies to:** every app, site and hackathon build, by me or by any coding agent.
**Last researched:** 28 Nov 2026, from the 15 X posts Henry picked (11 on 28 Nov, 4 more later the same evening; listed in §0) plus each designer's profile, recent top posts and portfolio site.
**How to use:** read §1 (the 10 rules) and §12 (the pre-ship checklist) every time. Take tokens from `recipes/tokens.css` and effects from `recipes/effects.css`. Copy motion and 3D code from `recipes/*.tsx` (now also `trace-and-expand.tsx`). Every file in `recipes/` has been typechecked (TypeScript 7, motion 14.14, lenis 1.3, @react-three/fiber 9.8, three 0.187) and rendered in Chrome: see `recipes/demo-render.png`, `recipes/react-render.png` and `recipes/trace-render.png`.

> Credits use `refs/<handle>/<file>`. Every path is under `/workspace/design-standard/`. Videos were not watched as video. I looked at 9-frame contact sheets (`*-sheet.jpg`) taken evenly across each clip, plus single frames. So the motion descriptions below are based on those stills.

---

## 0. The references and what each one teaches

| Designer | Post Henry sent | Their style (from profile, top posts and site) | What we take |
|---|---|---|---|
| **Anuar D.** @Anuar_DesignX (design engineer, Figma/AE/Rive/Framer) | "20/30. Scanning a receipt" (6s video) | A 30-day series of **single-interaction product moments**. Near-black screens with neutral grey UI, where colour shows up only as **light**: prismatic spectral glows, glowing bezier wires, pulses. In light mode, soft lavender-grey paper, pixel-dissolve QR reveals, and buttons that morph through states ("Pay $48 → Issuing ticket… → Save ticket → Saved to this phone"). Site: dark bento portfolio, Onest + Geist, hairline cards, and a side index with a dash for the active item. | Colour is spent on **state changes, not decoration**. One hero interaction per screen. Buttons narrate the process. `refs/anuar_designx/post-video1-sheet.jpg`, `r2123038515214659791-1-sheet.jpg` (node editor), `frame-node-3s.jpg`, `r2125575241728663907-1-sheet.jpg` (prismatic voice), `r2126662404767437027-1-sheet.jpg` (ticket), `site-fold.png`, `site-scroll1.png` |
| **Himanshu** @himanshubuildss (founder, Scrolltide) | Scrolltide library promo (40s video) | Scroll-driven 3D template sites: a **circular 3D card slider**, painterly WebGL heroes ("Nocturna" footer with animated swans), and particles that break apart and re-form. Site: deep-space gradient hero, Bricolage Grotesque 88px at −0.03em, Space Mono labels, and a tech-stack marquee (React, GSAP, Three.js, Lenis, Shaders). | 3D ring carousel, scroll-scrubbed scenes, and mono eyebrow labels. `refs/himanshubuildss/post-video1-sheet.jpg`, `r2125910749927374959-1-sheet.jpg`, `site-fold.png` |
| **Dottaa** @HelloDottaa (design engineer) | "Shichat App UI" (4 images) | Bold consumer mobile apps. Light #EFEFEF canvas, **one saturated brand gradient** (magenta→orange) on a single hero object (a 3D mascot) and on the primary FAB only. Heavy condensed wordmark, real photography, big 24px radii and pill nav with a raised centre action. Also dark onboarding with floating avatar chips and one orange CTA. | Restraint: a single loud colour, used twice per screen at most. Real imagery. 3D mascot or object as the brand moment. `refs/hellodottaa/post-media1..4.jpg`, `_sheet-post.jpg`, `_sheet-recent.jpg` |
| **Yash** @heyyashd (product designer, Design Sea agency) | "Crazy UI animation for Free" (4 × 20s) | **Micro-interaction studies** on pure white: notification stack collapse ("Focus" toggle → "Notifications silenced"), share sheet where avatars spring in and Invite morphs to blue "✓ Sent", and gradient-orb avatars. Mobile onboarding shots with illustrated heroes, a single accent per app, and a black pill CTA with an arrow. Site: Satoshi 72px/900, blue highlight chip in the headline. | Morphing buttons, avatar stacks, list choreography, gradient-orb avatars. `refs/heyyashd/post-video1-sheet.jpg`, `post-video2-sheet.jpg`, `r2126120294566056197-1-sheet.jpg`, `_sheet-photos.jpg`, `site-fold.png` |
| **Dionis** @Dionisselamii (builds Uizze, "UI taste for agents") | "5 skills that kill AI slop" (13s video) | Promotes agent design skills: Uizze, ThinkUI, Taste Skill, **Emil Kowalski's design-engineering skill** and **Vercel's Web Interface Guidelines**. The video toggles "slop → unslop": a generic flat-blue dashboard card becomes a layered card with a stacked-card depth effect and a pixel-dissolve transition. Note: two links in the post are cut short (`github.com/emilkowalski/s`, `github.com/vercel-labs/ag`). I resolved them to `emilkowalski/skill` and `vercel-labs/agent-skills` and cloned both into `refs/_skills/`. `Leonxlnx/taste` returned 404. | The rules in Emil's skill (easing, durations, springs, press feedback) and Vercel's guidelines are part of this standard. `refs/dionisselamii/post-video1-sheet.jpg`, `site-uizze-fold.png`, `site-thinkui-fold.png`, `refs/_skills/` |
| **Viktor Oddy** @viktoroddy (founder, MotionSites) | "15 free AI design resources" (7s video) | MotionSites: 900+ prompt-built **3D/scroll websites**, including holographic wireframe busts, a winged statue with editorial overlay type ("ORSIDIAN", "FIND YOUR ARTIST"), product stores where jackets spin in a ring, and Pixar-style 3D mascots on flat saturated colour fields. List links: land-book, godly, 60fps, fontshare, realtimecolors, coolors, lucide, svgl, shots.so, cosmos. | Big editorial type that overlaps 3D objects. One object per hero. Product as the interface (ring / lens / shelf). `refs/viktoroddy/post-video1-sheet.jpg`, `r2125553641956462678-1-sheet.jpg`, `site-fold.png` |
| **Marcelo** @MarceloDesignX (MDX studio, HorizonX) | "5 libraries that kill AI slop" (6s video) | Dark **widget bento** (HorizonX/Arc-style): thermostat dials, revenue charts with one highlighted bar, activity rings, plasma orb and glass keys with **coloured glow on near-black**. WebGL "Glow Box" (soft glass squircle with a bloom), an "SVG → 3D" grass-texture extruder, and the MDX studio site (particle cloud that explodes inside a light beam, astronaut silhouette, thin wide-tracked display type). | Widgets as tiny products. Each card gets one dominant data point and one accent. Glow as a material. `refs/marcelodesignx/post-video1-sheet.jpg`, `r2119250190351643033-1-sheet.jpg`, `r2122157218875220289-1-sheet.jpg`, `r2124769963986526470-1-sheet.jpg`, `site-mdx-fold.png`, `site-horizonx-fold.png` |
| **Csaba Kissi** @csaba_kissi (dev, Kinetics) | "5 must-know resources" (44s video) | Developer resource lists. The video scrolls through **Arc UI (uiarc.dev)**: shadcn-installable, motion-rich components (action swipe, elastic slider, number field, signature pad). His site, Kinetics, has 162 spring animation examples with params like `spring(320, 24)` and `magnet(0.35)`. | Component-level motion with named spring params. `refs/csaba_kissi/post-video1-sheet.jpg`, `site-uiarc-fold.png`, `site-kinetics-fold.png` |
| **Florent Ademaj** @MaybeFlorent (Oversight studio, Framer/Webflow templates) | "if you build websites with AI" (18s video) | Oversight Supply sections: **3D editorial scenes** (posters floating in a concrete room, type-specimen books opening, infinite grid corridors, flying photo collages), warm off-white #F0EFEB, "Tasa Orbiter" display type, and a $6k brand-plus-site case study. | Warm neutrals, editorial composition, 3D used for atmosphere rather than gimmick. `refs/maybeflorent/post-video1-sheet.jpg`, `r2125652811950239959-*-sheet.jpg`, `site-fold.png`, `site-supply-fold.png` |
| **BenjaminUIX** @BenjaminUIX (Filmagic) | "Free websites to study micro-animations" (12s video) | Curates motion references: 60fps.design, ripplix, useanimations, detail.design, designspells, landing.love. Builds Filmagic: Inter 89px/600 at −0.04em on a violet aurora. Other top posts: shadcn, coss ui, kibo-ui, tactileui, bencho, beui, transitions.dev. | Study real shipped apps frame by frame before inventing motion. `refs/benjaminuix/post-video1-sheet.jpg`, `site-60fps-fold.png`, `site-filmagic-fold.png` |
| **Suraj Sharma** @suraj_sharma14 | "Powerful websites you should know (part 1)" | **Not a design post.** It's a text-only list of AI resources: roadmap.sh, theresanaiforthat, lmarena, artificialanalysis, HF Spaces, excalidraw. No media. His profile is about AI and builder opportunities. | Nothing visual. Excalidraw is useful for planning page layouts (§9). |
| **Jaimin** @jaimintf (founder of AppLlama, studies top-earning iOS apps) | "people overcomplicate designing apps" (30s video) | The strongest reference for **app UX craft**. His method: give the AI references, ask for 10 inspired designs shown in one artifact, pick the winner. The video shows a "Juni" app artifact: ten hand-drawn, illustrated screens on one page, each with its own palette. Top posts are short **rule cards** with before/after demos: skeleton loaders instead of spinners, squircle corners, shared-element transitions, "10 rules so people don't relearn their iPhone", tab-bar studies, splash screens (floating avatar bubbles that fall and settle, a swipe-up hint) and paywalls ("shake your phone" to reveal a 50% discount). Site (AppLlama): dark, floating tilted app icons, Instrument Sans 88px/500 at −0.035em, one peach pill CTA. | Show the shape of the page while loading. Use continuous (squircle) corners. Animate between screens with shared elements. Study real top-grossing apps before designing, and generate several options, then choose. `refs/jaimintf/post-video1-sheet.jpg`, `r2123786458721116225-*-sheet.jpg`, `r2124169366845665791-1-sheet.jpg`, `r2125978786202276138-1-sheet.jpg`, `r2123071132224077889-1.jpg`, `site-fold.png` |
| **Wasim** @wasimships (growth and AI-agency account) | "Most CRACKED open-source animation repos for AI coding agents" (18s video) | A list post (Remotion skills, motion-canvas, Motion, anime.js, Manim and others; 18 links, 8 of which came through in the API response). The **video is the useful part**: a series of small card interactions. A health-app card stack that swaps and slides, a grocery-list card whose avatar chips fold into a full list, and a dark "1124 contributions" card with a green pixel grid that expands into a ranked list with logos. His other posts are growth and marketing threads. Reference list site: jiro.build (templates, Geist + DM Sans, "Live in *Minutes*" with one italic word). | Expand-in-place cards (chips ⇄ list), stacked-card depth, and a pixel-grid data card. `refs/wasimships/post-video1-sheet.jpg`, `site-jiro-fold.png`, `site-impeccable-fold.png`, `site-motion-fold.png` |
| **Max Inspo** @maxinspo (small curator account, 146 followers) | "The best UI components ready to use" (18s video) | Another curated list (libraries.dev, beUI Pro, Arc UI, Bencho, BoardUI, **AffectUI**, Kobra, Watermelon). The video walks through **AffectUI, "UI for AI agents"**: agent components such as Autonomy Dial, Agent Graph, Trace Waterfall, Thinking State, Agent Ledger and Writing Assistant, in a clean light docs layout with a left component tree, preview/code tabs and a "Copy" button. This is the closest match to Fair Call's own subject. Product sites: beUI Pro (warm amber gradient hero, Inter 60px/500 at −0.025em), BoardUI (dashboard widgets), Kobra (ABC Diatype + Departure Mono, plain white), Watermelon (black with one lime accent, Inter 80px at −0.05em). | UI patterns for showing what an AI agent did: a timing trace, a graph, a ledger, and a "how much autonomy" dial. `refs/maxinspo/post-video1-sheet.jpg`, `_sites2-0.jpg`, `_sites2-1.jpg` |
| **woodxbt** @woodxbt (AI researcher/builder, 228 followers) | "I make animations that don't look like AI, these 15 GitHub repos" (35s video) | Mass-produced "N GitHub repos" lists (Remotion, Three.js, Excalidraw, Lottie, rembg, ComfyUI, Hallmark, unslop and others). The **video** is a 3D tabletop scene: a paper book on a wooden desk with pencils and mugs, hand-coloured pop-up paper cut-outs for each repo, a shallow depth-of-field blur and warm window light. Another video is a dark film-studio set with spotlights. The scene itself is the design here; the lists add no design rules. | Illustrated, tactile 3D can be a brand moment (like Dottaa's mascot), but it's expensive. Nothing to copy for Fair Call. `refs/woodxbt/post-video1-sheet.jpg`, `r2124482580896498142-1-sheet.jpg` |

**Common thread across all 15 (the last four add three things):** (a) show the *shape* of a thing before its content arrives, (b) show an AI agent's work as a timeline or graph, never as a spinner, and (c) generate several options and pick, instead of accepting the first. And the original thread: they're all reacting against "AI slop", meaning the same blurry blue-purple gradient hero, a gradient headline, identical bordered cards and generic icons. What they do instead is **one strong idea per screen, real objects or imagery, light used as a material, motion that explains a state change, and type with real contrast in scale.**

---

## 1. The 10 rules (non-negotiable)

1. **One signature moment per page.** Every page gets one thing worth screenshotting, like Anuar's glowing node wire, Marcelo's glow orb or Scrolltide's 3D ring. Everything else stays quiet. If you can't name the moment, the page isn't designed yet.
2. **Colour is light, not paint.** Use neutral near-black (#08080a) or warm off-white (#f4f4f2) surfaces with greys. Spend saturated colour only on state (yes/no, active, success) and on the signature moment's glow. **No navy-tinted backgrounds, no gradient-filled headlines, no purple-blue blobs behind everything.**
3. **Type does the heavy lifting.** Hero type is 44→92px fluid, tracked −0.04 to −0.05em, line-height ~0.98, weight 500–600. Every reference site measured lands here (Filmagic −0.04em, uiarc −0.057em, ThinkUI −0.04em, HorizonX −0.05em). Use mono uppercase eyebrows for meta. Put tabular numbers on every price, odd and count.
4. **Hierarchy through surface, not borders.** Build depth with surface steps (bg → surface → surface-2) plus an inset top highlight and a soft drop. A 1px hairline sits at 7% white at most. A wall of equal bordered boxes is slop.
5. **Every interactive thing has every state.** That means default, hover (pointer devices only), pressed (`scale(.97)`), focus-visible ring, disabled, loading and success/error. Buttons **morph** to show progress (Anuar ticket, Yash "Sent"). No dead clicks and no spinners without words.
6. **Motion explains cause and effect.** Use `ease-out` for anything responding to the user, keep it under 300ms (sheets up to 500ms), use springs for anything dragged or layout-shifting, and never `ease-in` or `transition: all`. Animate only `transform`, `opacity`, `filter` and `clip-path`. (Emil Kowalski skill, `refs/_skills/emilkowalski_skill/skills/emil-design-eng/SKILL.md`.)
7. **3D is earned and built properly.** Use CSS 3D (`perspective` + `preserve-3d`) for card rings and tilts. Use R3F with real shaders for particles and glow. Always lazy-load, cap DPR at 2, keep a static poster fallback, and add nothing that blocks the first paint or the main action.
8. **Real content, real imagery.** Use real market questions, real numbers and real source names, never "Lorem" or "Card title". If there's an image slot, use a real photo, a rendered 3D object or a product screenshot, never a stock gradient.
9. **Mobile is designed, not squeezed.** Design 375 first: a thumb-zone primary action, a bottom sheet instead of a modal, 44px touch targets and safe-area padding. Test 320, 375, 768, 1024, 1440 and 200% zoom. Nothing may overflow horizontally.
10. **Screenshot review before anyone sees it.** Every page is screenshotted at mobile, tablet and desktop, in dark and light, then compared side by side with the relevant reference image in `refs/`. If it looks worse than the reference, it doesn't ship (§12).

**Added after the second batch (apply with the 10 rules):**
- **Show the shape, not a spinner.** Loading = a skeleton shaped like the final content (jaimintf). For an AI pipeline, show a **trace** (what ran, how long, what passed or failed) rather than "Loading…" (maxinspo/AffectUI). Recipe: `TraceWaterfall`.
- **Continuous corners** on big rounded things (`.squircle`, jaimintf). Falls back to normal radius where unsupported.
- **Generate 3 options, pick one.** For any new page, design three distinct directions first (jaimintf's "10 inspired designs in one artifact" method, scaled down), then choose with the reference side by side.
- **Expand in place.** Collapsed summary chips and the expanded list are one object that morphs (wasimships), not a navigation to a new page. Recipe: `ExpandCard`.

---

## 2. Tokens

Source of truth: **`recipes/tokens.css`**. Summary:

### Type
| Token | Value | Use |
|---|---|---|
| `--font-sans` / `--font-display` | **Geist** (fallback Inter) | One family. Display = same family, tighter tracking. (Anuar: Geist+Onest; uiarc: Inter+Geist; MotionSites: Geist/Inter) |
| `--font-mono` | **Geist Mono** (or JetBrains Mono) | Eyebrows, hashes, addresses, timestamps (Kinetics, Scrolltide use mono labels) |
| Optional expressive display | Instrument Sans (ThinkUI), Bricolage Grotesque (Scrolltide), Satoshi (Design Sea) | Marketing hero only, never in app UI |
| Scale | 11 / 12 / 13 / 15 / 17 / 20 / 24 / 32 / 44 / hero `clamp(44px, 1.2rem+6.2vw, 92px)` | App body = 15px. Marketing body = 17px. |
| Tracking | hero −0.045em, titles −0.03em, UI −0.011em, caps +0.08em | |
| Line height | hero 0.98, titles 1.08, body 1.55 | Body max-width 65ch |
| Numbers | `font-variant-numeric: tabular-nums` on every number that changes | |

Next.js: `import { Geist, Geist_Mono } from 'next/font/google'`. Docs: https://nextjs.org/docs/app/getting-started/fonts

### Colour
- **Dark (default):** bg `#08080a`, bg-2 `#0e0e11`, surface `#131316`, surface-2 `#1a1a1e`, surface-3 `#222227`, line `rgb(255 255 255/.07)`, line-2 `.12`. Text: fg `#f4f4f5`, fg-2 `#c9c9cf`, fg-3 `#8b8b94` (5.5:1 on surface ✓), fg-4 `#5d5d66` (2.9:1, **decorative or disabled only**).
- **Light:** bg `#f4f4f2` (warm, like Oversight's #f0efeb and Supply's #ececeb), surface `#fff`, fg-3 `#5f5f68` (6.3:1 ✓).
- **Semantic:** dark yes `#34d399` / no `#fb7185` / warn `#fbbf24`. Light yes `#047857` (5.5:1) / no `#e11d48` (4.7:1). Each has a `-soft` 9–12% tint for pills.
- **Accent:** one per product. Dark `#a3b3ff`, light `#3b4ef5`. The accent appears at most **twice per screen** (Dottaa rule): the primary action and the current state.
- **Glow palette (only for light effects):** violet `#a78bfa`, pink `#f0abfc`, plus the semantic yes and no. Prismatic spectrum: `#ff4d6d #ffbe0b #3ddc97 #3a86ff #8338ec`.
- Contrast was verified with a WCAG formula (see the end of §11).

### Spacing, radius, elevation
- 4pt grid: 4 8 12 16 20 24 32 40 48 64 80 96 128. Section padding `clamp(64px, 10vw, 144px)`. Gutter `clamp(16px, 4vw, 32px)`. Max width 1200px.
- Radius: 6 / 10 / 14 / 20 / 28 / 36 / pill. **Nested rule: inner radius = outer radius − padding** (a 28px sheet with 8px padding holds 20px cards).
- Elevation `--shadow-1/2/3`: in dark mode, an inset 1px top highlight + a 1px ring at the line colour + a soft negative-spread drop. In light mode, a ring + a tiny contact shadow + a soft drop.

### Motion
| Token | Value | When |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Default. Enter and respond. |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Things moving on screen, wires drawing |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Sheets and drawers |
| `--d-press` 140ms · `--d-fast` 180ms · `--d-base` 240ms · `--d-slow` 360ms · `--d-sheet` 480ms | | |
| `springSnappy` | `{type:'spring', visualDuration:.25, bounce:.15}` | Buttons, tabs, toggles |
| `springSoft` | `{visualDuration:.4, bounce:.2}` | Cards, layout, lists |
| `springLazy` | `{visualDuration:.6, bounce:.1}` | Hero objects |
| Pointer-follow | `{stiffness: 320, damping: 24}` | Tilt and magnetic (Kinetics `spring(320,24)`) |

Docs: Motion transitions https://motion.dev/docs/react-transitions · Emil's easing table `refs/_skills/emilkowalski_skill/skills/emil-design-eng/SKILL.md` §"How fast should it be?"

**Tailwind v4 mapping** (paste into `globals.css` after importing tokens.css):
```css
@import "tailwindcss";
@import "./tokens.css";
@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));
@theme inline {
  --color-bg: var(--bg); --color-bg-2: var(--bg-2);
  --color-surface: var(--surface); --color-surface-2: var(--surface-2); --color-surface-3: var(--surface-3);
  --color-line: var(--line); --color-line-2: var(--line-2);
  --color-fg: var(--fg); --color-fg-2: var(--fg-2); --color-fg-3: var(--fg-3); --color-fg-4: var(--fg-4);
  --color-accent: var(--accent); --color-yes: var(--yes); --color-no: var(--no); --color-warn: var(--warn);
  --color-yes-soft: var(--yes-soft); --color-no-soft: var(--no-soft); --color-warn-soft: var(--warn-soft);
  --font-sans: var(--font-sans); --font-mono: var(--font-mono);
  --shadow-1: var(--shadow-1); --shadow-2: var(--shadow-2); --shadow-3: var(--shadow-3);
  --ease-out: var(--ease-out); --ease-drawer: var(--ease-drawer);
}
```
Docs: https://tailwindcss.com/docs/theme

---

## 3. Component recipes

Each recipe lists anatomy → states → code → reference.

### 3.1 Nav
- **Marketing:** floating pill bar, `max-width: 720px`, centred, `top: 12px`, glass (`backdrop-filter: blur(16px) saturate(160%)` on `color-mix(in oklab, var(--bg) 70%, transparent)`), shadow-2, height 52px. Logo on the left, 3–4 links at 14px fg-3 (hover → fg), and one primary pill on the right. Anuar's site does this (`refs/anuar_designx/site-scroll1.png`: name, city clock, EN/RU, a green Contact pill). Scrolltide and HorizonX use full-width with centred links.
- **App, desktop:** a 56px top bar with the logo, a search field (⌘K hint in a mono kbd chip), and the balance chip + avatar on the right. No ticker inside the bar. Put a live ticker below it only if it carries real live data, and make it pause on hover.
- **App, mobile:** a bottom tab bar of 64px plus the safe area, max 5 items, glass, icons 22px + 11px labels. The active tab gets a `layoutId` pill behind it. If there's a primary create action, raise it in the centre (Dottaa Shichat `refs/hellodottaa/post-media1.jpg`).
- Hide on scroll down and show on scroll up for marketing (Motion `useScroll` + `useMotionValueEvent`). Docs: https://motion.dev/docs/react-use-scroll

### 3.2 Hero
- **Composition:** headline left (≤ 12 words, 2–3 lines), sub ≤ 2 lines at fg-3, two CTAs (primary pill + secondary ghost), plus one proof line in 13px fg-3 (for example "19,500+ builders"). On the right or behind: **the signature object**. That's a real product UI built from live components (not a screenshot) or a 3D object.
- **Never:** a gradient-filled headline word, a floating stack of three random cards, a lone blob glow.
- **Do:** make the object *do* something within 1s of load. The wire draws, the number ticks, the card flips. Scrolltide, Filmagic, MDX and the Oversight sections all have a moving centrepiece (`refs/maybeflorent/post-video1-sheet.jpg`).
- Entrance: `HeroIntro` in `recipes/motion-recipes.tsx`, a non-uniform stagger with blur 8px → 0 and 0.5–0.7s ease-out.

### 3.3 Buttons, every state
Code: `recipes/effects.css` §12 (`.btn`, `.btn-primary|secondary|ghost|yes|no`, sizes sm 34 / md 44 / lg 52) and `MorphButton` in `recipes/motion-recipes.tsx`.

| State | Spec |
|---|---|
| Default | Pill, 44px, 500 weight, −0.011em. Primary = inverted (fg on bg) with an inset top highlight. |
| Hover | Only inside `@media (hover:hover)`. Background mixes 12% toward bg. 180ms ease-out. |
| Pressed | `scale(.97)`, 140ms ease-out |
| Focus-visible | 2px accent outline, 2px offset. Never remove it. |
| Disabled | 45% opacity, `cursor: not-allowed`, plus a reason shown nearby ("Enter an amount") |
| Loading | Keep the width (Motion `layout`). Spinner + verb ("Placing…"). `aria-busy`. |
| Success | Morph to semantic colour + ✓ + past tense ("Placed"), reset after 1.8s (Yash `refs/heyyashd/post-video2-sheet.jpg`, Anuar ticket `refs/anuar_designx/r2126662404767437027-1-sheet.jpg`) |
| Error | Shake 6px × 2 (spring) + inline message below. Never only a toast. |

### 3.4 Cards
- `surface` + `shadow-2` + radius 20. Padding 20 (mobile 16).
- **One dominant data point per card** (Marcelo widgets: "$2,104,380", "24°", "64%"). Supporting text at fg-3, 13px.
- Hover (pointer devices): spotlight (effects.css §4) or a −2px lift. **Not both.**
- Selected or active: a glow ring (`.node-active`) or a conic beam (`.beam`). Use it for one card at a time.
- Market card anatomy: category eyebrow (mono) · question 17/600, max 3 lines · sparkline (1.5px stroke, no fill or a 10% fill) · Yes and No price chips as tabular nums · footer of volume + time left in mono 12px.

### 3.5 Inputs
- 44px tall (52 on marketing), surface-2, radius 12, inset top highlight, no visible border until focus.
- Focus: a 1px accent ring plus a 4px `accent/15%` halo, 180ms.
- Label above at 13/500 fg-2, helper text below at 12 fg-3, and errors below in `--no` with an icon, linked via `aria-describedby`.
- Number inputs: steppers ± (Arc number field, `refs/csaba_kissi/post-video1-sheet.jpg`), preset chips (+$5 +$10 Max), and a tabular-nums value.
- Big prompt input (Make page): a 3-line textarea in a surface-2 card, with mic and send buttons inside at bottom-right and suggestion chips under it (ThinkUI, Uizze heroes).

### 3.6 Tabs and segmented controls
- `Segmented` in `recipes/motion-recipes.tsx`: the pill uses a shared `layoutId` with `springSnappy`. `role="tablist"` / `aria-selected`.
- Underline tabs for page sections: 2px underline that slides with `layoutId`.
- Docs: https://motion.dev/docs/react-layout-animations

### 3.7 Tables and lists
- Rows of 56px, separated by hairlines **inside** a surface, never boxed rows. Number columns right-aligned with tabular nums. Sticky header with glass.
- Hover row: surface-2. Clickable rows get a chevron at fg-4 that moves 2px right on hover.
- On mobile, tables become stacked row cards: primary text + right-aligned number, secondary line below.
- List add/remove: `Stack` recipe (`AnimatePresence mode="popLayout"` + `layout`), modelled on the Yash notification stack `refs/heyyashd/post-video1-sheet.jpg`.

### 3.8 Modals and sheets
- **Mobile → bottom sheet**, always. Use `Sheet` in `recipes/motion-recipes.tsx` (drag to dismiss by velocity, drawer easing, 28px top radius, grab handle, safe-area padding). For production use **vaul** (https://vaul.emilkowal.ski), which adds focus trap and scroll lock.
- **Desktop → centred dialog**, 480–560px wide, scale .96→1 + opacity 200ms ease-out, `transform-origin: center`, scrim `rgb(0 0 0/.55)` + blur 4px. Popovers grow from their trigger (`transform-origin` at the trigger).
- Native `<dialog>` + `@starting-style` (effects.css §14) for simple cases. Docs: https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style

### 3.9 Toasts
- **Sonner** (https://sonner.emilkowal.ski). Bottom-centre on mobile, bottom-right on desktop, stacked, swipe to dismiss. Wording: past-tense fact + an undo or link ("Bet placed · View receipt").
- Toasts never carry the only copy of an error. Errors also show inline.

### 3.10 Empty, loading and skeleton
- **Empty:** a small illustration or 3D object (not a grey icon in a circle), one sentence on why it's empty and one action. Use the real noun: "No bets yet. Pick a market that ends today."
- **Loading:** skeletons that match the final layout box for box (`.skeleton` effects.css §13), with a low-contrast shimmer at 1.6s linear. After 2s, add words describing what's happening.
- **Long process** (AI referees, chain writes): show a **narrated pipeline** with each step's real status, never a bare spinner, and when it finishes keep a **`TraceWaterfall`** (`recipes/trace-and-expand.tsx`) with the real time of each step. Anuar's "Issuing ticket → Signing your ticket → Ready to scan" is the model.

### 3.11 Charts
- One line, 1.5–2px, `stroke-linecap: round`. Area fill 0→12% of the line colour. No gridlines except one dashed baseline at fg-4/30%.
- Crosshair on pointer: a vertical hairline + a dot + a floating value chip (mono, tabular). Pointer capture for touch scrubbing.
- Highlight **one** bar or point with colour and keep the rest at fg-4 (Marcelo revenue chart `refs/marcelodesignx/post-video1-sheet.jpg`).
- Draw in with `pathLength` 0→1 at 1.2s ease-in-out, once, on first view only.
- Library: hand-rolled SVG for sparklines. For full charts, Recharts or visx, restyled to these tokens.

---

## 4. Page layout recipes (plan each one in Excalidraw first: boxes, then content, then motion)

### Landing
1. Nav (floating pill)
2. Hero: headline + sub + CTAs + proof line | **signature object**
3. Live proof strip (real data: live markets, numbers ticking)
4. "How it works" as a **pinned scroll story** (`PinnedSteps` in `recipes/scroll-gsap.tsx`) or a 3-step bento where each tile *demonstrates* its step
5. Bento of features (2×2 + 1 wide). Each tile is a tiny working widget (Marcelo / HorizonX)
6. Social proof / partners as a logo row in fg-4 (svgl.app logos)
7. Final CTA band + footer (Himanshu's "Nocturna" footer shows a footer can be a moment)

### Auth
Split screen on desktop: left is the form (max 400px, centred vertically), right is a live product moment (not a marketing collage). On mobile the form goes full screen with the brand moment as a 30% top band. One primary method (Google), then email, and the errors stay inline.

### Dashboard
A 12-col grid at desktop and 4-col on mobile. The top row is 3–4 KPI widgets (one dominant number each), the middle is the main chart or list (8 cols) plus a side panel (4 cols), and the bottom holds activity. Each widget follows the card rule in §3.4.

### List and detail
- **List:** a filter bar (segmented control + search + sort) that becomes sticky under the nav, then a grid of 1/2/3/4 columns at 375/768/1024/1440. Infinite scroll or "Load more" with skeleton rows.
- **Detail:** a two-column layout of content (fluid) + an action rail (360–400px, sticky). On mobile the action rail becomes a sticky bottom bar that opens a sheet. The bottom bar sits **above** the tab bar with 8px of clearance and the safe area respected.

### Settings
A left rail of sections on desktop or a list → push on mobile. Group fields in surfaces with hairline-separated rows. Each row has a label + description on the left and a control on the right. Danger zone last, in a `--no` tinted surface.

---

## 5. Motion recipes (with code)

All of these are in `recipes/motion-recipes.tsx` and `recipes/connector.tsx`, typechecked and rendered.

| # | Pattern | Reference | Built with | Docs |
|---|---|---|---|---|
| M1 | Hero stagger + blur-in | Scrolltide / Filmagic heroes | Motion variants + `stagger()` | https://motion.dev/docs/stagger |
| M2 | Morphing button (idle → loading → done) | Yash share, Anuar ticket | `layout` + `AnimatePresence mode="popLayout"` | https://motion.dev/docs/react-animate-presence |
| M3 | Segmented `layoutId` pill | Everywhere | `layoutId` | https://motion.dev/docs/react-layout-animations |
| M4 | Avatar stack insert | Yash share | `layout` + spring | same |
| M5 | Rolling number | Marcelo widgets | `useSpring` + `useTransform` (prod: `@number-flow/react` https://number-flow.barvian.me) | https://motion.dev/docs/react-use-spring |
| M6 | Pointer tilt | HorizonX cards | motion values → `rotateX/Y`, spring 320/24 | https://motion.dev/docs/react-motion-value |
| M7 | Drag-dismiss sheet | Jupiter / iOS | `drag="y"` + velocity | https://motion.dev/docs/react-drag |
| M8 | List choreography | Yash focus stack | `popLayout` + blur exit | — |
| M9 | Scroll-linked parallax | Oversight sections | `useScroll({target, offset})` | https://motion.dev/docs/react-scroll-animations |
| M10 | **Glowing wire + travelling pulse** | **Anuar node editor** `refs/anuar_designx/frame-node-3s.jpg` | SVG cubic Bézier, `pathLength` draw-in, `feGaussianBlur` glow, dash-offset pulse | https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feGaussianBlur |

How the glowing wire works (from `frame-node-3s.jpg`): nodes are dark cards (#111, 1px hairline). The **active** node gets a violet rim plus a two-layer bloom. The wire is a horizontal S-curve (`C` control points at 50% of dx), drawn as a dim 10% white hairline at rest. When it activates, a violet stroke draws along it with `pathLength`, and a short bright dash (8% of the length) travels from source to target in a pink→violet gradient. Port dots turn white with glow. Code:

```tsx
// recipes/connector.tsx (excerpt)
const dx = (to.x - from.x) * 0.5;
const d = `M ${from.x} ${from.y} C ${from.x + dx} ${from.y}, ${to.x - dx} ${to.y}, ${to.x} ${to.y}`;
<motion.path d={d} stroke={color} filter={`url(#glow-${id})`} initial={false}
  animate={{ pathLength: active ? 1 : 0, opacity: active ? 1 : 0 }}
  transition={{ duration: 0.9, ease: [0.77, 0, 0.175, 1], delay }} />
<motion.path d={d} stroke={`url(#pulse-${id})`} strokeWidth={3} pathLength={1} strokeDasharray="0.08 1"
  initial={{ strokeDashoffset: 0.08 }} animate={{ strokeDashoffset: -1 }}
  transition={{ duration: 1.6, ease: 'linear', repeat: Infinity }} />
```

CSS-only motion (effects.css):
- **Prismatic light** (Anuar voice note `r2125575241728663907-1-sheet.jpg`, receipt scan): a blurred `conic-gradient` spectrum anchored at the bottom with `mix-blend-mode: screen`, breathing 5s. §7
- **Scan reveal** (receipt): `clip-path: inset(0 0 100% 0) → inset(0)` + a blurred glowing scan line. §8
- **Conic beam border** with `@property --angle`. §6. Docs: https://developer.mozilla.org/en-US/docs/Web/CSS/@property
- **Native scroll-driven reveal**: `animation-timeline: view()` inside `@supports`. §11. Docs: https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline/view · https://scroll-driven-animations.style
- **Pixel-dissolve** (Anuar QR, Uizze toggle): a grid of N×N cells whose opacity is staggered by a random delay. CSS: `.cell{animation: px .4s var(--ease-out) both; animation-delay: calc(var(--r) * 600ms)}`, with `--r` set per cell from `Math.random()`.

**Rules (from Emil's skill + Vercel guidelines):**
- Keep UI under 300ms. Never `ease-in`. Never animate from `scale(0)` (start at .95–.98 + opacity). Popovers take `transform-origin` from the trigger. Prefer CSS transitions for interruptible UI. Add `blur(2px)` to hide crossfade seams. Keep animated blur ≤ 20px. Write per-frame values to refs or motion values, never React state. Don't use `transition: all`.
- Things the user sees 100×/day get **no** animation, or only press feedback. Celebrations happen once.

---

## 6. Scroll recipes

- **Lenis + GSAP ScrollTrigger** frame-locked: `SmoothScroll` in `recipes/scroll-gsap.tsx`. Lenis is driven by `gsap.ticker`, `lagSmoothing(0)`, and `lenis.on('scroll', ScrollTrigger.update)`. It switches off under reduced motion. Docs: https://github.com/darkroomengineering/lenis · https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- **Pinned story**: `PinnedSteps` pins the section, scrubs a timeline (`scrub: 0.6`), snaps between steps and fills a progress bar. It's wrapped in `gsap.matchMedia()` so it only runs at ≥768px with motion allowed. Always clean up with `useGSAP` (https://gsap.com/resources/React/).
- **When to use what:** Motion `useScroll` for element-level parallax and progress; GSAP when you need pinning, snapping or long timelines; native `animation-timeline` for simple reveals with no JS.
- GSAP (including ScrollTrigger and SplitText) is free for commercial use. Install `gsap` + `@gsap/react`.
- Scroll-jacking is only for marketing pages. **Never inside the app.**

---

## 7. 3D recipes

| # | Pattern | Reference | Technique | Code |
|---|---|---|---|---|
| D1 | **3D card ring** | Scrolltide "Circular Slider", HorizonX hero, MotionSites jacket ring | CSS: `perspective` on the stage, `transform-style: preserve-3d` on the ring, each card at `rotateY(i·360/n) translateZ(r)`, and the ring pushed back by `translateZ(-r)` so the front card is true size. Radius ≈ (w/2)/tan(180°/n) + gap. | effects.css §9 (rendered: `recipes/demo-render.png`) |
| D2 | Pointer tilt | HorizonX, Anuar cards | `perspective(900px) rotateX/rotateY` from pointer, springs, children `translateZ(40px)` for parallax layers | `TiltCard` |
| D3 | **Particle morph** | MDX studio hero `refs/marcelodesignx/r2122157218875220289-1-sheet.jpg`, Himanshu "breaks into particles and reforms" | R3F `<points>` with two equal-length position buffers (`position`, `aTarget`), a custom vertex shader that mixes them with a per-particle staggered `smoothstep`, sin-noise drift, additive soft sprites, and `MathUtils.damp` for frame-rate-independent easing. For mesh shapes, sample with `MeshSurfaceSampler`. | `ParticleHero` in `recipes/three-recipes.tsx` (rendered: `recipes/react-render.png`) |
| D4 | Glow orb / glow box | Marcelo "Glow Box" `r2119250190351643033-1-sheet.jpg`, plasma orb | Fresnel rim (`pow(1-dot(N,V), 2.2)`) + a time-shifted two-colour band, transparent. For the soft squircle "box" look, apply the same shader to a `RoundedBox` (drei) and add `@react-three/postprocessing` Bloom. | `GlowOrb` |
| D5 | Spline scene | MotionSites 3D mascots | Only if a designer supplies the `.splinecode`: `@splinetool/react-spline`, lazy-loaded with a poster. | https://docs.spline.design |

R3F rules: load the Canvas with `next/dynamic(() => import(...), { ssr: false })`. Use `dpr={[1, 2]}`, `gl={{ antialias:false, powerPreference:'high-performance' }}`, and `frameloop="demand"` when static. Pause when off-screen (IntersectionObserver), show a poster `<Image>` under reduced motion or when there's no WebGL, keep particles ≤ 15k on mobile, and never let 3D sit under a tap target. three 0.187 logs a "THREE.Clock deprecated" warning from inside R3F 9.8. It's harmless.
Docs: https://r3f.docs.pmnd.rs/getting-started/introduction · https://drei.docs.pmnd.rs · https://threejs.org/docs/#examples/en/math/MeshSurfaceSampler · https://developer.mozilla.org/en-US/docs/Web/CSS/transform-style

---

## 8. Surfaces, glass, grain, light

- **Grain:** effects.css §1. An SVG `feTurbulence` data URI as a fixed overlay at 6% `overlay`. It removes gradient banding and makes surfaces feel physical (Grainient, MDX, Oversight). Docs: https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feTurbulence
- **Glass:** only for things floating over content (nav, tab bar, sheets' scrim). Use `backdrop-filter: blur(16px) saturate(160%)` on a 70% bg mix, with an inset top highlight. Never on cards that sit on a plain background, because it just reads as grey.
- **Gradient hairline:** effects.css §3 (`mask-composite: exclude`). Top-lit, 18% → 2% → 6%.
- **Ambient light:** at most one large, very low-opacity radial at the top of the page (`radial-gradient(60% 40% at 50% 0%, accent/8%, transparent)`). No drifting blobs.
- **Light as feedback:** glows (`.node-active`, `.beam`, prism) appear **only** when something is active, live or resolved.

---

## 9. Process (how to actually do it)

1. **Find the reference first.** Before designing a page, pick 1–2 images from `refs/` (or 60fps.design, mobbin, godly) that match its job, and write in the PR or plan what you're taking from each.
2. **Plan the page in boxes** (Excalidraw or ASCII in the plan): sections, then content, then the one signature moment, then the motion list.
3. **Tokens first, components second, pages third.** No one-off colours or sizes. If a value isn't in tokens.css, add it to tokens.css.
4. **Build states before polish.** Check loading, empty, error, disabled and success for every component.
5. **Motion last, and only from §5–7 recipes.** If a new effect is needed, study the reference frame by frame, write down the exact technique (what's transformed, the easing, the duration), then build it as a recipe file first.
6. **Screenshot review** (§12) and fix. Repeat until it beats the reference.

Agent skills worth loading (cloned in `refs/_skills/`): Emil Kowalski `emil-design-eng`, `animate`, `choreograph`, `review-animations` (`refs/_skills/emilkowalski_skill/skills/`). Vercel `web-design-guidelines` (`refs/_skills/vercel_agent-skills/skills/web-design-guidelines/`, rules in `references/command.md`).

---

## 10. Responsive rules

- Breakpoints: 375 (design), 640, 768, 1024, 1280, 1440. Test **320** too.
- Fluid type with `clamp()`. Containers `width: min(100% - 2*gutter, 1200px)`.
- `overflow-x: clip` on html and body, plus `min-width: 0` on flex and grid children. Long strings (addresses, hashes, URLs) get `overflow-wrap: anywhere` or middle-truncation (`4Xk9…p2Qa`).
- Touch targets ≥ 44×44. Hover effects only inside `@media (hover:hover)`.
- `100dvh`/`svh`, not `100vh`. `env(safe-area-inset-*)` on bottom bars and sheets.
- **200% zoom:** at 1440 width × 200% = a 720 CSS px layout, so it must use the tablet layout cleanly. No fixed heights on text containers, and no sticky elements taking more than 30% of the viewport.
- Bottom tab bar + sticky action bar: the action bar sits above the tabs with 8px of clearance, and the content gets enough `padding-bottom` that the last item isn't hidden.

## 11. Accessibility

- Text contrast ≥ 4.5:1 (body) and ≥ 3:1 (≥ 24px, or bold ≥ 18.66px, and UI component boundaries). Tokens verified: dark fg-3/surface 5.49, light fg-3/surface 6.32, light yes 5.48, light no 4.70, dark yes/no/accent ≥ 6.9. **fg-4 is decorative or disabled only.** (WCAG 2.2: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum)
- Reduced motion: wrap the app in `<MotionConfig reducedMotion="user">`, and every CSS animation has a `prefers-reduced-motion` fallback (all in effects.css). Lenis and GSAP timelines are disabled, and 3D shows a poster. Keep opacity fades, since they're still useful.
- Focus: visible 2px ring everywhere. Sheets and dialogs trap focus and return it to the trigger. `Esc` closes.
- Semantics: real `<button>` and `<a>`, `role=tablist`, `aria-live="polite"` on prices that tick and on process steps, `aria-busy` on loading.
- Colour is never the only signal: Yes/No carry text as well as green/red.
- Follow the Vercel Web Interface Guidelines: https://github.com/vercel-labs/web-interface-guidelines

## 12. Pre-ship checklist (run every time; paste the result into the PR or report)

**Screens:** capture each route with Playwright at **375×812, 768×1024, 1440×900, and 1440×900 @ 200% zoom**, in **dark and light**, both above the fold and full page. Open them yourself and put each next to its reference image from `refs/`.

- [ ] Each page has exactly one signature moment, and I can name it.
- [ ] No gradient-text headlines, navy backgrounds, random blobs or identical bordered card walls.
- [ ] Hero type uses the token scale and tracking. Numbers are tabular.
- [ ] Every button and input shows hover, pressed, focus, disabled, loading and success/error (open each one and check).
- [ ] Loading = matching skeletons. Empty = a real message + an action. Errors are inline.
- [ ] No horizontal scroll at 320 or at 200% zoom. Long hashes wrap or truncate.
- [ ] Mobile primary action sits in the thumb zone and doesn't overlap the tab bar or safe area.
- [ ] Animations: only transform/opacity/filter/clip-path. UI ≤ 300ms. No `ease-in`. No `transition: all`.
- [ ] Reduced motion: toggle it (Playwright `reducedMotion: 'reduce'`) and confirm nothing moves except fades, and 3D shows the poster.
- [ ] Contrast spot-check on fg-3 text and on coloured pills.
- [ ] Lighthouse/INP sanity: 3D lazy-loaded, LCP element is text or a poster image.
- [ ] Console has no errors or hydration warnings. No dev-overlay badge in the screenshots.
- [ ] Side by side with the reference, ours is **at least as good**. If not, write down what's missing and fix it before showing anyone.

Playwright snippet:
```js
const { chromium } = require('playwright');
const sizes = [['mob',375,812],['tab',768,1024],['desk',1440,900]];
for (const theme of ['dark','light']) for (const [n,w,h] of sizes) {
  const ctx = await browser.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:2, colorScheme: theme });
  const p = await ctx.newPage(); await p.goto(url); await p.waitForTimeout(1200);
  await p.screenshot({ path:`shots/${route}-${n}-${theme}-fold.png` });
  await p.screenshot({ path:`shots/${route}-${n}-${theme}.png`, fullPage:true });
}
// 200% zoom: viewport 720x450 at deviceScaleFactor 2 renders what a 1440x900 screen shows at 200%.
```

---

## Appendix: what couldn't be accessed or was cut short
- **Second batch (4 posts):** all four posts, their media and each account's latest ~25 posts were fetched. Wasim's list post has 18 links but the API only returned 8 resolved URLs (the rest are shortened and unresolved). Jaimin's post points to a prompt and artifact link that the API didn't expand, so I could only study the video. Only the first 3 of his 10-video posts were downloaded. Max Inspo and woodxbt posts are link lists, so I studied the one video each plus the product sites they list. Several of those sites (AffectUI, beUI, BoardUI) were captured above the fold only.
- All 11 posts and their media were fetched through the X API, along with the latest ~25 posts from 9 of the designers. I skipped the timelines of Suraj and Csaba because their posts are text resource lists, but I captured Csaba's site (Kinetics) and the Arc UI site his video shows. 126 post images and videos are in `refs/`, along with 43 video contact sheets and 16 portfolio-site captures. Videos were analysed only from extracted frames.
- Suraj Sharma's post has no media and no design content.
- Dionis's post links `github.com/emilkowalski/s` and `github.com/vercel-labs/ag` are cut short in the post itself (the t.co links redirect to those broken URLs). I matched them to the real repos. Leon's `Leonxlnx/taste` repo returned 404.
- The Himanshu Scrolltide promo clip mostly shows a dark modal (the 3D "Circular Slider" detail). Later frames are mostly black in the extraction.
- No page text addressed to AI agents was found on the fetched sites. uiarc.dev links an `llms.txt`, and Bencho describes an MCP server. Both are normal product features, not instructions. I didn't act on anything in page content.
