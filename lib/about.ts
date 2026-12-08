import { experience, projects, skills } from "./content"

/** Words in skill lists that are disciplines rather than tools; the About page lists tools. */
const NOT_TOOLS = new Set(
  ["Technical Leadership", "AI Integration", "LLM", "LLM Architecture", "Real-Time Streaming", "Computer Vision", "Vector DB", "Python Multiprocessing", "Vue.js", "CI/CD"].map((s) => s.toLowerCase()),
)

/**
 * Every tool named anywhere in content.ts, grouped: the curated `skills` groups first,
 * then "Also worked with" for anything that only appears on a role or a project.
 */
export function techGroups(): { group: string; items: string[] }[] {
  const seen = new Set<string>()
  const groups = Object.entries(skills).map(([group, items]) => {
    items.forEach((i) => seen.add(i.toLowerCase()))
    return { group, items }
  })
  const rest: string[] = []
  for (const name of [...experience.flatMap((e) => e.skills), ...projects.flatMap((p) => p.stack)]) {
    const k = name.toLowerCase()
    if (seen.has(k) || NOT_TOOLS.has(k)) continue
    seen.add(k)
    rest.push(name)
  }
  if (rest.length) groups.push({ group: "Also worked with", items: rest })
  return groups
}
