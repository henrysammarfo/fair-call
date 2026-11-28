# Landing map (v9 direction, not deployed)

Brief from Henry: dark by default, real glass (blur, translucent layers, inner highlights, grain), glowing light, big editorial type over a real 3D object or shader, scroll-driven reveals, widget grids with glowing orbs, glow wires, morphing cards. No flat white cards, no cloud icon, no check-mark logos.

Honesty note on sources: the copyable prompts behind Viktor's MotionSites and Himanshu's Scrolltide are paywalled ("Copy prompt" needs an account), so they could not be pasted literally. What I used instead is everything visible in `refs/`: the video frame sheets, the site captures, the fonts and sizes measured in each `site-info.json`, and the skills in `refs/_skills` (Anthropic frontend-design, Emil Kowalski, Vercel guidelines). Henry's phone screenshots are private files that only the parent agent can open, so I worked from the parent's description of them.

## Three hero directions (all built at `/lab/a`, `/lab/b`, `/lab/c`, local only)

| Dir | Name | Reference it is built from | What carries it |
|---|---|---|---|
| A | The Object | Viktor (`viktoroddy/post-video1-sheet.jpg`: a real 3D hero object, huge type behind it), Himanshu (3D and particle sites, `recipes/three-recipes.tsx`) | The brand mark itself as a glass slab with an extruded mark, three orbiting referee lights, dust, bloom, scroll and pointer driven rotation. Bricolage Grotesque 780 at 190px behind it. |
| B | The Glass Bench | Marcelo (`marcelodesignx/post-video1-sheet.jpg`: widget grid, glowing orbs, glass keys), Anuar (`anuar_designx`: glow wires and node editor), Max Inspo AffectUI (run and trace widgets) | Bento of glass widgets: chance chart with glowing line, orb widget, verdict, animated referee wires into YES, real trace bars. |
| C | The Tide | Himanshu / Scrolltide site (`himanshubuildss/site-fold.png`: fluid warm and cool shader, centred 88px headline, pill CTAs), Wasim (morphing cards) | Full-bleed WebGL gradient field, centred type, one glass market card that carries the verdict. |

## Section map for the full landing (after Henry picks a hero)

| Section | Reference | Moment |
|---|---|---|
| Hero | A, B or C above | the one signature moment |
| Live markets strip | Marcelo widget cards | glass cards with spotlight, orb behind the leading market |
| How it works, 3 steps | Dionis / Wasim scroll recipes: Lenis plus GSAP pinned story (`recipes/scroll-gsap.tsx`, already built as `HowSteps`) | pinned panel, steps advance with scroll |
| Proof and verdict | Anuar glow wires plus the trace waterfall (`recipes/trace-and-expand.tsx`) | real referee circuit, bars draw in on view |
| Why it is fair | Viktor large type blocks | three statements, each a full-width line with a hairline that draws |
| Built on | AffectUI "used by" row | plain logo row, only partners that are true |
| FAQ | Emil Kowalski accordions (spring open) | one open at a time |
| Final call | Scrolltide closing band | big type on a shader slice |
| Footer | Scrolltide footer plus program address | glass panel with copy and explorer buttons |

## Skills applied
- Anthropic frontend-design: one memorable thing per page, design plan before code, avoid the template tells (one accent word, caps eyebrows everywhere, identical rounded card walls). Eyebrows are kept to the mono pill in the hero and small data labels only.
- Emil Kowalski: transform and opacity only, UI under 300ms, springs for opening, no `ease-in`, reduced motion respected.
- Vercel guidelines: focus-visible, no `transition: all`, tabular numbers, 44px targets.

## Logo
Three custom marks with wordmarks drawn from real font outlines and then modified (see `src/components/brand/Marks.tsx`): Tally (the double l with a lit cap, Bricolage 780), Quote (the closing quote mark with a lit dot on the i, Instrument Serif), Peak (a crossbar-less A as a caret with the verdict lit inside, Unbounded 640). Each is also the 3D object in hero A.
