# Next phases: prompts for Claude Code

Paste one prompt per session, in order. Each assumes Claude Code has read `CLAUDE.md` (it loads automatically) and points it at `design/HANDOFF.md`. Use plan mode (Shift+Tab) for P2 and P3: they touch the WebGL code and are worth reviewing before edits.

---

## P2a · Persistent canvas and pinned cluster fly-through  ✅ done (Dec 2026)

```
Read design/HANDOFF.md sections 1, 5 and 6. Move the point cloud from the hero box into one
persistent, fixed, full-viewport canvas behind the page (pointer-events none), still loaded
lazily by the same rules as HeroCloud (WebGL available, reduced motion off, on idle).

Scroll states, driven by ScrollTrigger (scrubbed, linear):
- Hero: cloud occupies the right half on desktop (same composition as today), below the text on phones.
- Proof + About: cloud dims to ~30% opacity and drifts.
- Clusters: pin the section for ~3 viewport heights on desktop (>= 1024px only). The camera flies
  to each of the six clusters in order; the matching card is highlighted at each stop.
  Clicking a card jumps the scroll position to that stop. No pin on phones.
- Work and below: cloud fades out; the canvas stops rendering when fully transparent.

Keep the CSS poster for no-WebGL and reduced motion. Keep labels in sync. DPR <= 1.5.
Acceptance: npm run build passes; 60fps on a mid laptop; no layout shift; reduced motion shows
no pin, no scrub; Lighthouse mobile performance stays >= 90.
```

## P2b · Project shape morphs  (cluster figures on hover are done; this is the per-project version)

```
Read design/HANDOFF.md section 8. Add morph targets to the point cloud: for each project in
lib/content.ts projectMeta, generate a target point set for its shape (ring with five lanes,
frustum over a 10x10 tile wall, film strip, linked blocks, waveform ribbon). Generate them
procedurally in a build-time script (scripts/shapes.ts) and write Float16 binaries to
public/shapes/<id>.bin, 20-60KB each. Load them lazily.

In the shader, blend from cluster positions to the active target with a uMorph uniform
(snappy ease, 500ms). Trigger: hovering a card in Selected work (desktop), and the case study
cover on /work/[slug]/. Points not needed by a shape fade to the background.

Acceptance: hover any work card and the cloud takes its shape; leaving restores the clusters;
reduced motion and phones show the static ProjectShape CSS instead.
```

## P2c · Loader, page transition, menu

```
Read design/HANDOFF.md section 7.
1. Loader: mono "INDEXING 64%" bottom-left with a thin bar, real progress from fonts + point
   data + shape targets. Hard cap 2.5s with a visible Skip link. Not shown again in the same
   session (sessionStorage). Must not delay HTML content for crawlers.
2. Home -> case study transition: the project's cluster expands to fill the screen (900ms),
   then the case study cover fades in with the cloud already in the project's shape.
   Use the View Transitions API where supported; fall back to a plain navigation.
3. Phone menu: below 640px, a "Menu" pill that opens a card stack (links, Ask, contact).
   Focus trap, Escape closes, MENU becomes CLOSE.
Acceptance: keyboard and screen reader work through all three; reduced motion skips the
transition and the loader animation.
```

## P2d · Cave story pass

```
Read CLAUDE.md and components/gl/CameraRig.tsx. The home page is one descent through the cave
(hero → six cluster stops → down to the orb). Here is the story I want it to tell: <story>.
Propose where short lines of copy could appear along the way (for example in the #descent
spacer, over the orb), add them to lib/content.ts, and keep the static (no-WebGL) page
reading well without them. Check at 390px and 1440px and with reduced motion. Plan first.
```

Ideas to try later: a soft ambient bed that starts only after a sound toggle; the orb reacting to the pointer; a static Blender render of the cave as the no-WebGL poster.

## P3 · Ask v2: embeddings and streamed answers

```
Read lib/retrieval.ts and design/HANDOFF.md section 1. Keep the search() signature.
1. Build step (scripts/embed.ts): chunk lib/content.ts the same way buildChunks() does, embed
   each chunk with an embedding API (key from env, never committed), quantise to int8, write
   public/index/embeddings.json (target < 200KB).
2. Edge function (Cloudflare Worker in /worker, deployed separately from the static site):
   POST { query } -> embeds the query, does cosine top-k against the same index, then streams
   an answer through my LLM gateway with citations to chunk ids. Rate limit per IP, daily
   budget cap, response cache keyed by normalised query. Return cost and latency in the
   final SSE event.
3. Client: show retrieval results immediately (from the index), then stream the answer
   under them, with sources as links and a small mono readout "cache hit · 12ms · $0.0000".
   If the worker is unreachable or over budget, keep v1 behaviour silently.
Acceptance: no keys in the client bundle; works with JS disabled (falls back to links);
answers never invent projects or numbers (system prompt restricts to retrieved chunks).
```

## P4 · Case study for one project (repeat per project)

```
Read design/HANDOFF.md section 8 and the case study template in app/work/[slug]/page.tsx.
Here are the details for <PROJECT>:
<paste: one-line outcome, problem, role/team/dates, architecture, publishable numbers,
 screens allowed or not, decisions, one thing I'd change>

1. Update lib/content.ts for this project (copy only from what I gave you; no invented numbers).
2. Extend the case study page with: Problem, Architecture (interactive HTML diagram: nodes and
   edges as elements, click a node to show its detail), Results (3-4 numbers), Decisions.
3. Build the signature scene described in HANDOFF section 8 as its own client component,
   lazy-loaded, with a static fallback for reduced motion and phones.
Acceptance: page builds statically; scene is keyboard operable or purely decorative;
Lighthouse mobile >= 90.
```

## Adding a new project

```
Add a project to lib/content.ts (projects array) and to projectMeta with a cluster, a shape,
a scene title and scene text. It appears on the home page, in Ask results and at
/work/<id>/ automatically. If it needs a new shape, add it to ProjectShape and to the P2b
shape script.
```

## P5 · Launch checklist

```
1. Share images: app/opengraph-image.tsx and app/work/[slug]/opengraph-image.tsx generated at
   build time (static export compatible), using the cave palette (paper/ink tokens, orb accents) and Inter Tight.
2. Plausible or Umami analytics with events: ask_query, case_study_open, call_click,
   email_click. No cookies banner needed if the tool is cookieless.
3. Lighthouse CI in GitHub Actions on PRs (mobile perf, a11y, SEO >= 90).
4. sitemap.xml and robots.txt (app/sitemap.ts, app/robots.ts with static export).
5. Test: Safari iOS, Chrome Android (low end), Firefox, keyboard only, VoiceOver.
```
