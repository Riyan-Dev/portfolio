# Portfolio v2: working notes for Claude Code

Personal portfolio of Muhammad Riyan (AI Full Stack Engineer). Design direction: **"Latent Space"**: the portfolio is an embedding space; projects, roles and skills are points in a WebGL cloud that visitors can query.

**Before any UI work, read `design/HANDOFF.md`.** It is the design spec. `design/reference/*.html` are static copies of the approved design boards; open them to see the target. `design/PROMPTS.md` lists the next phases.

## Commands

- `npm run dev`: local dev at http://localhost:3000 (no base path)
- `npm run build`: static export to `out/`. Run this before saying a change is done.
- `npm run typecheck`: `tsc --noEmit`
- `npm run preview`: production build with the `/portfolio` base path, served at http://localhost:4000/portfolio/ (the only way to test the v1 time machine locally)
- Deploy: push to `main`; `.github/workflows/deploy.yml` builds with `NEXT_PUBLIC_BASE_PATH=/portfolio` and publishes to GitHub Pages.

## Stack

Next.js 16 App Router (Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · three.js + @react-three/fiber · GSAP 3 (ScrollTrigger, SplitText, ScrambleText) · Lenis. Fonts are self-hosted from `@fontsource` through `next/font/local`.

## Hard rules

- **Static export only** (`output: "export"`). No route handlers that need a server, no middleware/proxy, no ISR, no `next/image` optimisation. Every dynamic route needs `generateStaticParams` and `dynamicParams = false`.
- **Base path:** `next/link` handles it. For raw `<a href>` / `<img src>` to files in `public/`, wrap the path in `withBase()` from `lib/site.ts`.
- **Content lives in `lib/content.ts` only.** Components read from it; never hardcode project copy in JSX. Numbers must be real and come from that file; never invent stats.
- **Tokens live in `app/globals.css` (`@theme`).** The whole site is the dark "Go deeper" cave. Token names are semantic, not literal: `paper` is the page ground (cave black), `card` a raised surface, `ink` / `ink-2` the light text, `muted`, `faint` (decorative only, fails 4.5:1), `hairline`. Accents come from the orb: `text-accent` (lilac) for accent text, scores and the "retrieved" state; `bg-orb` (pink-blue gradient, dark text) for primary CTAs; `text-orb` for the one accent word (via `<Accent>`); `orb-pink` / `orb-blue` / `orb-violet` for small marks. Do not add colours.
- **Headlines:** at most one serif-italic word per headline, via `<Accent>`. Mono micro-labels use the `label-mono` utility.
- **Motion:** use the tokens in `lib/motion.ts`; import GSAP from `lib/gsap.ts` (plugins are registered there). Every animation checks `prefersReducedMotion()` and does nothing when it is true. Content must be visible in the server HTML: animate *from* a hidden state in a layout effect, never hide with CSS.
- **WebGL:** one fixed, full-viewport canvas behind the home page (`components/gl/SceneLayer.tsx` → `LatentCanvas`): the "Go deeper" cave. Rocks, water mirror, orb and post-processing (bloom on desktop, vignette, grain, text scrims) live in `CaveWorld.tsx`; rocks come from `scripts/blender/deep_rocks.py` (re-run it rather than editing the GLB). `CameraRig.tsx` flies the camera along **one** damped Catmull-Rom path through stations (hero → backdrop → six tour stops → mid-descent → the orb → a dive into its reflection; phones skip the tour) and a lens shift keeps the cave gap beside the text; never move the camera any other way. It publishes the derived state in `world` (`components/gl/world.ts`: hero, backdrop, tour, stop, bottom, dots); everything else reads that. Scroll ranges are written by ScrollTriggers into `scene` (`lib/scene.ts`): `approach` (hero → tour start, or → `#descent` on phones), `tourPos` (ClustersTour), `descent` (`#descent`, the results section after Clusters; only that tall version exists when the scene loads), `dive` (`#dive`, 140vh of scroll room after the results: the camera dives toward the orb's mirror image in the water and the fluid takes over; Selected work only starts entering once it is done). The six clusters float in the gap between the cliffs (`CLOUD_CENTER`, `CLOUD_SCALE`, `localCenter()`); the bottom (water, stones, orb) only appears during the descent, when every dot spirals onto the orb and the camera settles with the orb low on screen. Hover shapes in the "solid" set are real meshes in the orb finish (`SolidShapes.ts`, `iridescent.ts`); their dimensions must match `lib/shapes.ts`. After the dive the background is a GPU fluid simulation (`fluid.ts`, blended in `CaveWorld.tsx`). The hand-over: at 50% of the dive a small swirl starts inside the orb's reflection, its colour clipped to the reflection's projected circle and shifted to follow it (never drawn over rocks); from 70% the cave crossfades to dark water (`world.fluid`); the clip opens to the full screen only at the end. The fluid: it is simulated at 60% speed with low curl so it moves slowly; pointer moves stir it with a faint wake in the orb colours, but only once the reflection has fully gone; an occasional idle stir keeps it alive; once it covers the screen the 3D group (`cave-world`) is hidden and only the fluid renders. Sections below the dive (Selected work onwards, footer included) must keep transparent backgrounds so the fluid shows; cards stay opaque. Never drive per-frame values through React state. Pixel ratio capped at 1.5 (1.25 phones), the water mirror only renders near the bottom, the fluid only simulates once it shows, geometry and materials disposed on unmount. The CSS poster in `HeroCloud` is the no-WebGL / reduced-motion picture.
- **Clusters section:** server HTML is always the card grid; on desktop with WebGL and motion, `ClustersLayout` swaps in the pinned `ClustersTour`. ScrollTriggers created after layout changes must call `ScrollTrigger.sort()` then `ScrollTrigger.refresh()`. Inside a scoped `gsap.context(fn, el)`, pass elements, not selectors, for anything outside `el`.
- **Accessibility:** real `<button>` and `<a>` elements, visible focus, `aria-live` on Ask results, decorative 3D `aria-hidden`, text contrast at least 4.5:1, touch targets at least 44px.
- **`public/v1/` is a frozen archive** of the first site (see `design/V1-ARCHIVE.md`). Never edit, format or lint it. Link to it only through `TimeMachineLink` (plain `<a>`, never `next/link`).
- **Do not add:** UI kits (shadcn, MUI), framer-motion, a custom cursor, autoplaying sound, gradients or glow effects beyond the orb family (orb, iridescent figures and their halos, `bg-orb`, `text-orb`, the cave's bloom and vignette), or a third WebGL canvas, without asking.

## Map

```
app/                     layout (fonts, metadata, JSON-LD), home, /work/[slug], 404
components/site/         page sections (Header, Hero, AskBox, HeroCloud, Proof, About, Clusters + ClustersLayout + ClustersTour, ProofDescent (results during the descent + the #dive room; Proof is its static grid), Work + WorkReveal (entrance after the dive), Changelog, EducationStack, Footer)
components/gl/           SceneLayer (fixed layer, loading, labels, scroll ranges), LatentCanvas (R3F Canvas), CameraRig (journey path, lens shift), CaveWorld (rocks, water, orb, post, fluid blend + pointer stirring), fluid.ts (GPU fluid solver), PointCloud (clusters, hover, tour focus, descent), SolidShapes + iridescent.ts (hover figures), world.ts (shared constants and per-frame state), shaders.ts, camera.ts (poster projection only)
components/motion/       SmoothScroll (Lenis), Reveal, SplitLines, ScrubWords
lib/content.ts           all copy and data (+ v2 additions at the bottom)
lib/clusters.ts          the six clusters: ids, labels, 3D centres, spread
lib/retrieval.ts         Ask v1: BM25 + synonym expansion, in the browser
lib/focus-store.ts       which cluster is focused (Ask box → point cloud)
lib/scene.ts             scroll state for the WebGL layer, tour stop mapping, Lenis access
lib/webgl.ts             WebGL detection and per-device point budget
lib/shapes.ts            figures the clusters assemble into: "solid" set (stippled surfaces, default) and "wire" set; ?shapes=solid|wire to preview
lib/time-machine.ts      v1 archive URL and the rewind event (TimeMachineLink → TimeMachineOverlay)
public/v1/               frozen static build of portfolio v1 (2025–2026); do not edit
public/models/           3D assets: deep-rocks.glb (scripts/blender/deep_rocks.py)
scripts/blender/         Blender (bpy) scripts that generate 3D assets headlessly; rocklib.py holds the shared rock recipe
scripts/preview.mjs      serves out/ under /portfolio like GitHub Pages
design/                  HANDOFF.md (spec), PROMPTS.md (next phases), reference/ (design boards as HTML)
```

## Checking your work

1. `npm run build` passes.
2. Look at the page at 390px and 1440px wide, and once with reduced motion on (DevTools → Rendering → Emulate prefers-reduced-motion).
3. Ask box: "real-time video" should return Factory Copilot first; "LLM cost" should return Enterprise AI Platform first.
4. Hovering (or tapping, on phones) a cluster in the hero makes its dots assemble into its figure and the solid iridescent figure fade in within ~1.5 s, then release when the pointer leaves; in the tour each stop forms its figure. `?shapes=wire` shows the dot-only wireframe set.
5. Results: after the tour the five results play one at a time over the descent, each with its own animation (punch-in count, 1→100 with a dot grid, rising characters with bars, countdown with a shrinking bar, six people), then all five rise out of the orb into one row above it. With reduced motion they are a plain grid after Clusters.
6. Cave: the camera glides down through the cave from the hero, through About and the six tour stops, then sinks to the water while the dots spiral into the orb; the water, stones and orb never show before that. After the results it dives into the orb's reflection and the fluid takes over; only then does Selected work enter (cards surface out of the water, blurred and tilted back, then settle; artwork grows in; list rows slide in). Moving the pointer stirs the fluid slowly, and not before the reflection is gone. Shapes sit centred in the gap and never touch the rock.
7. Desktop: the cloud sits beside the headline, dims behind Proof/About, the Clusters block pins and visits all six clusters (step buttons jump to each), and the cloud is gone by Selected work. Phone: the cloud scrolls away with the hero; Clusters is a card grid.
8. Time machine (`npm run preview`): footer, Changelog and an Ask query like "old portfolio" all reach `/portfolio/v1/`; the rewind plays; the v1 bar's "Back to now" returns; the browser Back button does not leave the overlay up.
9. No console errors. Lighthouse performance and accessibility should stay at or above 90 on mobile.
