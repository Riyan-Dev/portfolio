# Muhammad Riyan · portfolio v2

Direction "Latent Space": the portfolio as an embedding space you can query. Next.js 16 static export, one WebGL point cloud, GSAP motion, deployed to GitHub Pages.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
```

To preview the production build exactly as GitHub Pages serves it (needed for the time machine):

```bash
npm run preview    # http://localhost:4000/portfolio/
```

## Time machine

The first portfolio (2025–2026) is archived as static files in `public/v1/` and served at `/portfolio/v1/`. It is linked from the footer, the end of the Changelog and the Ask box ("old portfolio"). See `design/V1-ARCHIVE.md` for how it was built.

## Edit content

Everything visible comes from `lib/content.ts`. Add a project there (and to `projectMeta` at the bottom of the file) and it appears on the home page, in Ask results and at `/work/<id>/`.

## Continue with Claude Code

`CLAUDE.md` is loaded automatically in every Claude Code session and holds the rules. The design spec is `design/HANDOFF.md`; the next phases are ready-made prompts in `design/PROMPTS.md`; the approved design boards are in `design/reference/` (open them in a browser).

```bash
cd portfolio
claude
> Read design/HANDOFF.md, then do P2a from design/PROMPTS.md. Plan first.
```

## Deploy

Push to `main`. `.github/workflows/deploy.yml` builds with `NEXT_PUBLIC_BASE_PATH=/portfolio` and publishes `out/`. In the repo settings, Pages → Source must be "GitHub Actions".
