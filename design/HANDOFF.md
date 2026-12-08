# Design handoff: Portfolio v2, "Latent Space"

Approved direction: **B · Latent Space** (Dec 2026). Design canvas: https://claude.ai/artifact/QHnLvptHz9NAYpKqq4uEqr (private to the owner). Static copies of its boards are in `design/reference/`.

## 1. Concept

| | |
|---|---|
| Metaphor | The portfolio is an embedding space. Every project, role and skill is a point; visitors move through it and can query it. |
| Signature moment | Ask a question: the cloud flows, the nearest project cluster lights up with its score, and it opens as a card. |
| Where it recurs | Loader (points condense) · hero · transitions (camera flies between clusters) · case studies (cloud takes the project's shape) · 404 (points scatter, "vector not found") · footer (points form the hovered link's icon). |
| Borrowed from A (Gateway) | Live telemetry in the chrome: clock, status line, scores, later a live cost/latency readout on Ask v2. |
| Borrowed from C (Field of View) | Detection boxes, used only in the Factory Copilot case study scene. |
| Tier | Hybrid: real HTML content plus one persistent WebGL canvas. Fast, crawlable, works on phones. |

Audience: hiring managers and tech leads (desktop, read deeply), recruiters (phone, from LinkedIn, 20-second skim), founders and clients (want proof, then a call). Main action: book a call or email. Second: open a case study. Track: call and email clicks, case-study opens, Ask queries.

## 2. Status

| Area | v1 (this repo) | Next |
|---|---|---|
| Content | All from `lib/content.ts`, server-rendered | Rewrite per case study as details arrive |
| Hero + Ask | Built. BM25 retrieval in the browser; top hit focuses its cluster | Ask v2: embeddings + streamed answers (PROMPTS.md P3) |
| Cave (the whole home page) | Built (Dec 2026). The "Go deeper" world behind the page: Blender cliffs (`deep-rocks.glb`, 112 KB), bloom, vignette, grain. One damped camera path from the hero through the six tour stops, then down to the water (2 screens of `#descent`) where the dots spiral into the orb and the water reflects it; the bottom never shows earlier. As Selected work arrives the camera dives into the orb's reflection and a live fluid becomes the background for the rest of the page | Static cave poster for no-WebGL / reduced motion; sound |
| Point cloud | Built. One fixed canvas behind the page: hero framing, dimmed backdrop behind About, pinned six-stop cluster tour on desktop, fades out before Work. Ask focus, pointer parallax, CSS poster fallback | Shape morphs (P2b) |
| Sections | About (scrubbed words), Clusters, Results (in the descent), Selected work, Changelog, Education + Stack, Contact | Full-screen menu card stack |
| Case studies | Template at `/work/[slug]` with overview, highlights, facts, next project | Architecture diagram, results, decisions, signature scene per project |
| Motion | Lenis, line-mask headline reveals, card reveals, scramble on Ask results, reduced-motion paths | Page transition home → case study, loader |
| Sound | None | Optional, off by default (P2) |
| 404 | "Vector not found" | Scattering points |
| About page (`/about/`) | Built (Dec 2026), after the landonorris.com hero. Live background in the same canvas: plain black (`paper`) with faint fbm contour lines drifting slowly, bent by a small GPU fluid that follows the pointer and lit white where it flows; no gradient glows, no orb colours in the hero picture. Portrait (`riyan-portrait.webp`, Dec 2026): the user's black-and-white studio portrait, cut from its baked checkerboard with rembg plus a luminance matte against the light cells (dark hair and suit, so no light fringe), stray checker patches around the curls removed, blacks lifted slightly, sides and bottom faded into the dark. Helmet reveal (the Lando helmet swap): wherever the pointer's fluid flows (crisp edge, gone within about a second), the user's helmet (`helmet.webp`, from his own image: cut from its checkerboard, McLaren wordmark and LN logos painted out, recoloured to a white shell with dark trims (luminance inverted, no purple or blue; only the tech logos keep their colours), visor replaced by a clean glossy black one) shows over the head, visor at eye level, drifting a touch toward the pointer; no pointer → a slow trail of its own. `helmet-glow.webp` holds the linings (r, the original neon strips minus logos, text and visor), their halo (g) and a wireframe ghost of the helmet (b: panel edges, outline, a light triangle mesh). The linings pulse dark → white in a wave out from the visor; the ghost sits faintly over the head at all times (as on the reference), breathing, with a light sweeping down it, and gives way where the helmet is revealed. The picture is never still: the portrait leans toward the pointer with a lag (a small shift plus a few degrees of tilt in perspective), the helmet floats a touch further, the contour map slides the other way; with no hover (phones) it sways slowly on its own. Intro: lines spread from the centre, photo rises from black and settles, name and "now" card rise in. Pinned 260vh: portrait shrinks into a card while a serif row (orb gradient) and a sans row slide past each other behind it, then it dims (an overlay, not a CSS filter on the canvas); for the hand-over the message section slides up over the last 60vh of the hero (`[data-about-hero][data-motion] + section`, motion only) while the card drifts up and fades with the rows and the map lines, so the hero never ends on a hard edge; the canvas stops drawing once the card has gone (no signature). Then: message (summary), stack (every tool in content.ts, grouped, as logo tiles: Simple Icons brand marks drawn in the text colour, a line glyph for practices with no logo (RAG, caching, protocols…), a two-letter tile for tools Simple Icons lacks (OpenAI, xAI, ChromaDB, Truffle, Ganache, Fabric.js); each group flips its tiles up in turn as it scrolls in while every logo draws its outline then fills and the count ticks up; hover lifts the tile and shows the brand colour (dark brands go white); a strip of every brand logo drifts under the headline, served from one static sprite `about/stack-icons.svg`), soft skills (word pairs with evidence, chamfered cards, as a deck: the section pins and each step of scroll throws the top card up off the page, tilting left or right in turn, while the stack behind steps forward; an index of the six pairs and a 01/06 counter with a progress line track the top card; each card carries a small looping line drawing of its fact (`visual` key → SkillVisual: lead sending work to six engineers, requests through gateway/services/store, one pass along backend→frontend→streaming→inference, the cost bar falling to a tenth, a review pass checking each line and rewriting one, six medals lighting along a rising line), in muted lines with orb-pink/blue marks, CSS keyframes, still in their finished state with reduced motion; server HTML and reduced motion get the plain grid), education (CGPA big). Home links to it from the About section only | Soft-skill copy is a draft in `aboutPage` |
| Time machine | v1 archived at `/v1/` (static, noindex) with a "Back to now" bar; reached from footer, Changelog and Ask; 1.1s rewind overlay (year counts 2026 → 2025), skipped with reduced motion | Point cloud scatters into the rewind |

### Cluster figures (built)

Hovering a cluster in the hero (tap on phones, released after 3 s) makes its dots assemble into a figure; in the desktop tour the cluster at each stop forms its figure. Figures turn slowly (0.22 rad/s) at a 45°/35.26° isometric tilt. Assemble ~1.5 s with a per-point stagger, release ~0.6 s. A share of each cluster's points stays loose and fades to 12%.

Two sets live in `lib/shapes.ts`. `SHAPE_SET` picks the default; `?shapes=solid` or `?shapes=wire` previews either.

**Solid (default).** The dots condense onto the figure's surface (stipple-shaded while they travel), then a real mesh of the figure fades in with the orb's iridescent finish (`components/gl/SolidShapes.ts`, `iridescent.ts`), a soft halo and a coloured point light that catches the nearby rocks; the dots drop to a 30% shimmer just off the surface. Each figure's palette is phase-shifted so neighbours differ. Corner "atoms" stay on the faceted ones.

| Cluster | Figure | Meaning |
|---|---|---|
| 01 LLM platforms | Chat bubble with three "typing" dots | Talking to a model |
| 02 Vision and streaming | Camera, lens forward, viewfinder on top | Seeing and streaming video |
| 03 Full stack | Three stacked slabs | Interface over services over data: the stack |
| 04 Data and infra | Database drum with banded disks | The database symbol |
| 05 ML tooling | Small neural network (3–4–2 nodes, wired layer to layer) | The models the tooling trains and evaluates |
| 06 Leadership | Faceted icosahedron | Many faces held in one shape (the old vision figure, kept by request) |

The solid figures (01–05) are built once in `lib/shape-geometry.ts`; `SolidShapes.ts` renders those meshes and `lib/shapes.ts` scatters the dots over the very same triangles (area-weighted), so dots and solid always agree. The icosahedron keeps its analytic sampler and corner atoms.

**Wire.** Isometric line-art: vertices become "atoms" (bigger dots), edges dotted "bonds".

| Cluster | Figure | Meaning |
|---|---|---|
| 01 LLM platforms | Nested cubes joined corner to corner | A gateway wrapping the models |
| 02 Vision and streaming | A deck of five frames | A video stream seen side-on |
| 03 Full stack | Three stacked slabs | Interface, services, data |
| 04 Data and infra | 3×3×3 lattice | A grid of stores and services |
| 05 ML tooling | Cube with a tetrahedron inside | A model inside its harness |
| 06 Leadership | Cube with a hub bonded to every corner | One centre, everyone connected |

To add a figure: a solid is a `sample(rand) → { p, n }` function (area-uniform point plus outward normal); a wireframe is vertices plus edges, all within −1..1.

## 3. Sitemap

| Route | Content |
|---|---|
| `/` | Hero and Ask, proof numbers, about, six clusters, selected work, changelog, education and stack, contact |
| `/work/[slug]/` | One case study per project; grows as projects are documented |
| `/ask/` | Full-screen Ask with streamed answers and sources (phase 3) |
| `/lab/` | Small WebGL and AI experiments (optional, later) |
| `/cv/` | Print-friendly CV page plus the PDF (later) |
| 404 | Points scatter; Ask offered as the way back |

## 4. Design tokens (implemented in `app/globals.css`)

### Colour

Since Dec 2026 the whole site is the "Go deeper" cave: black ground, light text, accents from the orb. Token names stayed semantic, so `paper` is now the dark ground.

| Token | Hex | Use |
|---|---|---|
| paper | #050608 | Page ground (cave black) |
| card | #0D1016 | Cards, Ask box, case-study scene frames |
| ink | #EEF0F3 | Text, outline buttons |
| ink-2 | #C9CED8 | Secondary text |
| muted | #9BA3B5 | Labels, meta (7:1+ on paper) |
| hairline | #262A33 | Rules, card and input borders |
| faint | #5D6475 | Decorative only |
| accent | #C9B8FF | Orb lilac: accent text, scores, retrieved state, focus ring |
| orb-pink / orb-blue / orb-violet | #FF3DD8 / #3D7BFF / #B46BFF | Gradient stops; small marks (the header's status dot) |

Fills: `bg-orb` (blue → violet → pink, dark text, slides on hover) for primary CTAs; `text-orb` for the one accent word per headline. Glow lives only in the orb family (orb, iridescent figures and halos, the cave bloom).

### Type

| Role | Face | Sizes | Notes |
|---|---|---|---|
| Display | Inter Tight 600 | 92 / 72 / 56 / 44 / 32 px (fluid with clamp) | line-height 0.92–1.0, tracking −4.5% |
| Accent word | Instrument Serif italic 400 | inherits | One word per headline, never more |
| Body | Inter Tight 400/500 | 19 / 17 / 16 / 15 px | line-height 1.45–1.5 |
| Labels | JetBrains Mono | 11–12 px caps, +8% tracking | Indices, HUD, scores (`label-mono`) |

### Shape and space

- Radius: 20px large cards, 16px Ask box and small cards, 10px inputs, full pills.
- Corner brackets mark the "retrieved" state (`.brackets`).
- 8px spacing base; 112px between sections; outer margin `clamp(20px, 4vw, 56px)`; max content width 1320px; 12-column grid where a grid is needed.

## 5. Motion tokens (implemented in `lib/motion.ts` and `--ease-*`)

| Name | cubic-bezier | GSAP | Use |
|---|---|---|---|
| expo-out | 0.16, 1, 0.3, 1 | expo.out | Reveals, cards entering, 700–900ms |
| snappy | 0.35, 0, 0, 1 | power4.inOut | Camera and cloud moves, 600–1000ms |
| ui | 0.4, 0, 0.1, 1 | power2.out | Hover, pills, menu, 150–300ms |
| quad-out | 0.25, 0.46, 0.45, 0.94 | quad.out | Small fades, counters, 300–600ms |
| linear | none | none | Scrubbed scroll and idle noise only |

- Stagger: lines 60ms, words 30ms, cards 80ms. A whole chain stays under 600ms.
- One focal motion at a time; the cloud calms while text reveals.
- Scrub for story (clusters, about, footer). Trigger for content (cards, numbers), and it must never block reading.
- Reduced motion: no smooth scroll, pin or scrub; the cloud is the CSS poster; 200ms crossfades only.

## 6. Section specs (home)

| Section | Layout | Motion | Interaction | WebGL / assets | Phone |
|---|---|---|---|---|---|
| Hero | Text cols 1–6, cloud cols 7–12 | Headline lines rise from masks, 60ms stagger, expo-out 900ms. Cloud drifts. | Ask: type → nearest cluster focuses (fade old 250ms, new 900ms expo-out), results scramble in | Point cloud, 40k points (20k on ≤4 cores), DPR ≤ 1.5 | Text first, 360px cloud below, 10k points, labels show index only |
| Results (during the descent, after Clusters) | Sticky screen inside a 520vh section; one result at a time, alternating left/right of the orb (bottom on phones); then a 5-column row (2 on phones) above the orb | Scrubbed: ~10× punches in from a blur while counting up; 1 → 100 draws its arrow and lights a 100-dot grid; 3–4× climbs out of masks while the batched bar outgrows the old one; 10s → 1.4s counts down as its bar shrinks to 14%; 6 resolves from a blur and six dots pop in. Each leaves sinking toward the orb. Finally all five rise out of the orb into the row | None | Camera settles with the orb low on screen; side scrims behind single results, top scrim behind the row | Same sequence, results at the bottom |
| About | Label col + content | Words go faint → ink while scrolling (scrubbed) | None | Cloud dims (when persistent) | Same |
| Clusters | Desktop: pinned 3 screens, text column left (5 cols), stage right (7 cols). Grid elsewhere | Camera flies cluster to cluster with a dwell at each stop; detail card swaps (expo-out) | Step buttons 01–06 jump to each stop | Cloud zooms 1.7×, others dim to 14%, left column masked | Card grid, no pin |
| Selected work | 1 large + 2 medium + list | Cards rise 40px, 700ms expo-out | Hover: shape scales; phase 2 the cloud takes the project's shape (500ms) | One shape target per project, 20–60KB, lazy | Tap opens case study |
| Changelog | Full-width rows | Rows rise in | Hover fills the version tag with the accent | None | Rows stack |
| Descent (same section as Results) | The results section is the scroll room, only tall when the scene runs | Camera sinks from the last tour stop to the water; dots spiral into the orb 8–68%, orb fades in 55–80%, dots fade 74–90% | None | Water mirror (half res), stones fade up, orb + point light | Same, starting from the card grid |
| Dive → fluid (Selected work onwards) | `#dive`: 140vh of scroll after the results; then the fluid is the full-screen background behind Work, Changelog, Education and the footer (all transparent; cards opaque) | The results row scrolls away as the camera tilts to the orb's mirror image and sinks to the surface; at 50% of the dive a small pink/blue/lilac swirl starts inside the orb's reflection (clipped to it and following it, never over the rocks); from 70% the cave fades to dark water; only when it has gone does the fluid open up to the whole screen. Selected work enters only after: cards surface out of the water (110px below, 92% scale, tilted back 10°, 16px blur → settle over 1.3 s, expo-out), artwork grows in, list rows slide in | Once the reflection has fully gone, pointer moves push the water slowly and leave a faint, wide wake in the orb colours; a gentle idle stir every ~3.5 s | GPU stable fluids at 60% speed: velocity 128 (80 phone), dye 640 (360 phone), 20 (12) pressure iterations, low curl; no sparkles | Touch moves stir it; bloom off |
| Footer (contact) | CTA heading with Book a call + email, links, wordmark, version line, time machine | None | None | None | Same |

## 7. Loader, transitions, menu, cursor, sound

- Loader (phase 2): mono "INDEXING 64%" with real progress (fonts and point data). Hard cap 2.5s with a Skip link. Not shown on return visits (sessionStorage).
- Home → case study (phase 2): the project's cluster expands to fill the screen; the cover fades in with the cloud already in the project's shape (~900ms).
- Menu (phase 2, phone first): a stack of cards top-right (links, Ask, contact). MENU becomes CLOSE.
- Cursor: system cursor. Over the cloud only, a small ring may name the cluster under it.
- Sound (optional): off by default, soft ticks on retrieve and hover, choice remembered, visible toggle.

## 8. Project scenes (one per case study)

| Project | Shape | Scene | Proves |
|---|---|---|---|
| Enterprise AI Platform | Ring with five lanes | A question enters the gateway ring and routes category → adapter → tenant to one of five providers. Switch a provider off: the fallback chain takes over. Ask again: a cache hit skips generation and a live cost counter drops. | Gateway design, fallbacks, ~10x cost cut |
| Factory Copilot | Frustum over a 100-tile wall | Streams start only for tiles you look at. Slider from 1 to 100 cameras; a full queue drops frames visibly instead of stalling. Detection boxes from direction C. | Streaming architecture, backpressure, scale |
| VRT Annotation Tool | Film strip | Scrub a timeline; model pre-annotations appear as boxes. Drag one to correct it; the confusion matrix updates. | Annotation UX, model in the loop, evaluation |
| ScholarChain | Linked blocks | Points snap into blocks; a loan request appends a block; ask the RAG assistant a policy question. | Smart contracts plus retrieval |
| Vocal Aid | Waveform ribbon | Optional mic: voice becomes a particle ribbon with an accuracy score. Mic off: a sample clip plays. | On-device ML, accessibility |
| Next project | One shape, one scene, one headline number | | |

Rule: one signature scene per case study, never more.

### Case study page, top to bottom

1. Cover: title, one-line outcome, the scene running behind.
2. Meta row: role, period, organisation, team size, stack.
3. Problem: what was broken or missing, in three sentences.
4. Architecture: interactive system diagram in HTML (click a node for detail).
5. Signature scene.
6. Results: three or four real numbers, large.
7. Decisions: two or three trade-offs (chosen, rejected, why).
8. Next project: teaser; the cloud takes the next shape as you scroll.

### What to collect per project

One-line outcome and problem · role, team size, dates · architecture (services, stores, flows; a sketch is fine) · three or four publishable numbers · screens or recordings allowed to show (or "keep it abstract") · two or three decisions and one thing to change. Client confidentiality: architecture and outcomes only, no client data or screenshots without approval.

## 9. Budgets and fallbacks

- First meaningful view < 2.5s on 4G. HTML, CSS and fonts first; the 3D chunk loads on idle after first paint.
- JS before 3D < 200KB gzip; 3D chunk < 250KB gzip.
- 60fps target; DPR ≤ 1.5; canvas paused off-screen; < 4ms GPU per frame for the cloud.
- No WebGL, low power or reduced motion → CSS poster; everything else works.
- Ask works by keyboard; results are real links announced with `aria-live`.
- Full meta, per-page share images (phase 5), Person JSON-LD (done).
- Cave: one canvas; the water mirror renders only during the descent; DPR ≤ 1.5 (1.25 phone); bloom off on phones; rocks 112 KB, loaded on idle.
