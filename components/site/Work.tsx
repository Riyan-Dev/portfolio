import Link from "next/link"
import { projectMeta, projects } from "@/lib/content"
import WorkReveal from "./WorkReveal"
import ProjectShape from "./ProjectShape"
import SectionHead from "./SectionHead"

function metaLine(p: (typeof projects)[number]) {
  return [p.organization, p.period, p.role.split(" (")[0]].filter(Boolean).join(" · ")
}

export default function Work() {
  const featured = projects.filter((p) => p.featured)
  const [lead, ...rest] = featured
  const others = projects.filter((p) => !p.featured)

  return (
    <section id="work" aria-labelledby="work-h" className="container-site scroll-mt-6 pb-28">
      <SectionHead id="work-h" index="02 / Selected work" title="Selected work" />

      <WorkReveal className="flex flex-col gap-4">
        <Link data-reveal="lead" href={`/work/${lead.id}/`} className="group flex flex-wrap overflow-hidden rounded-[20px] border border-hairline bg-card text-ink transition-colors duration-300 ease-ui hover:border-accent/40">
          <div aria-hidden className="relative flex min-h-[340px] flex-[1_1_520px] items-center justify-center">
            <div className="transition-transform duration-700 ease-expo-out group-hover:scale-105">
              {/* GSAP animates this inner box; the outer one keeps its CSS hover transition. */}
              <div data-reveal-art>
                <ProjectShape shape={projectMeta[lead.id].shape} />
              </div>
            </div>
          </div>
          <div data-reveal-text className="flex flex-[1_1_400px] flex-col justify-end gap-4 p-9">
            <p className="label-mono text-muted">{metaLine(lead)}</p>
            <h3 className="text-[clamp(32px,3.4vw,48px)] font-semibold leading-none tracking-[-0.04em]">{lead.title}</h3>
            <p className="text-[17px] leading-normal text-ink-2">{lead.description}</p>
            <p className="label-mono flex items-center gap-2 text-xs text-accent">
              {lead.tags.slice(0, 5).join(" · ")}
              <span aria-hidden className="transition-transform duration-300 ease-ui group-hover:translate-x-1">→</span>
            </p>
          </div>
        </Link>

        <div className="grid gap-4 md:grid-cols-2">
          {rest.map((p) => (
            <Link key={p.id} data-reveal="card" href={`/work/${p.id}/`} className="group flex flex-col overflow-hidden rounded-[20px] border border-hairline bg-card transition-colors duration-300 ease-ui hover:border-accent/40">
              <div aria-hidden className="flex h-[280px] items-center justify-center overflow-hidden bg-paper">
                <div className="transition-transform duration-700 ease-expo-out group-hover:scale-105">
                  <div data-reveal-art>
                    <ProjectShape shape={projectMeta[p.id].shape} size={220} />
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3 p-7">
                <p className="label-mono text-muted">{metaLine(p)}</p>
                <h3 className="flex items-center gap-2 text-[32px] font-semibold leading-none tracking-[-0.03em]">
                  {p.title}
                  <span aria-hidden className="text-xl opacity-0 transition-all duration-300 ease-ui group-hover:translate-x-1 group-hover:opacity-100">→</span>
                </h3>
                <p className="leading-normal text-ink-2">{p.description}</p>
              </div>
            </Link>
          ))}
        </div>

        <ul className="mt-4 border-t border-hairline">
          {others.map((p) => (
            <li key={p.id} data-reveal="row">
              <Link href={`/work/${p.id}/`} className="group flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b border-hairline py-5.5">
                <span className="basis-[260px] text-2xl font-semibold tracking-[-0.02em] transition-colors duration-200 group-hover:text-accent">{p.title}</span>
                <span className="min-w-0 flex-[1_1_320px] text-ink-2">{p.subtitle}</span>
                <span className="label-mono text-xs text-muted">{p.period} →</span>
              </Link>
            </li>
          ))}
        </ul>
      </WorkReveal>
    </section>
  )
}
