# public/v1: the frozen v1 site ("time machine")

`public/v1/` is a static build of the first portfolio (2025–2026), served at `/portfolio/v1/`.
Treat it as an archive: do not edit, format or lint anything in it. Tailwind ignores it (`@source not` in `app/globals.css`).

## How it was made (Dec 2026)

1. Source: commit `a79ba40` ("updated information") of `main`, the version that was live before v2.
2. Patches applied before building, so it works under the new path:
   - `next.config.mjs`: `basePath: '/portfolio/v1'`
   - `lib/content.ts`, `components/about-me.tsx`: `/portfolio/...` asset paths → `/portfolio/v1/...`
   - `app/layout.tsx`: `robots: { index: false, follow: true }` (keeps the archive out of search results) and a fixed `TimeMachineBanner` with a relative `../` link back to the current site.
   - `hooks/use-fluidCursor.tsx` and `components/fluid-cursor.tsx`: return early when the canvas or WebGL is missing, and catch errors from the effect. The original crashed the whole page ("Application error") in browsers where WebGL is unavailable or disabled; with WebGL it looks exactly as before.
3. `npm ci && next build` with its own lockfile (Next 14.2.16), then `out/` copied to `public/v1/`.

To rebuild it: `git worktree add /tmp/v1 a79ba40`, apply the same patches, build, and replace `public/v1/`.

## Testing it locally

`npm run dev` cannot show it (the archive's asset paths include `/portfolio/v1`). Use:

```bash
npm run preview   # builds with the GitHub Pages base path and serves http://localhost:4000/portfolio/
```
