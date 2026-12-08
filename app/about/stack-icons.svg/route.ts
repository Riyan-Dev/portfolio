import { techGroups } from "@/lib/about"
import { iconId, techIcon } from "@/lib/tech-icons"

// Built once into out/about/stack-icons.svg: every brand logo as a <symbol>, so the drifting
// logo strip on /about references one cached file instead of inlining ~90 more paths.
export const dynamic = "force-static"

export function GET() {
  const symbols = techGroups()
    .flatMap((g) => g.items)
    .map((name) => ({ name, icon: techIcon(name) }))
    .filter((x) => x.icon.kind === "brand")
    .map(({ name, icon }) => `<symbol id="${iconId(name)}" viewBox="0 0 24 24"><path fill="currentColor" d="${icon.kind === "brand" ? icon.path : ""}"/></symbol>`)
    .join("")
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>`, {
    headers: { "Content-Type": "image/svg+xml" },
  })
}
