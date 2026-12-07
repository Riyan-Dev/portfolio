import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import Header from "@/components/site/Header"
import Footer from "@/components/site/Footer"
import ProjectShape from "@/components/site/ProjectShape"
import SplitLines from "@/components/motion/SplitLines"
import Reveal from "@/components/motion/Reveal"
import { projectMeta, projects } from "@/lib/content"

type Params = { slug: string }

export const dynamicParams = false

export function generateStaticParams(): Params[] {
  return projects.map((p) => ({ slug: p.id }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const p = projects.find((x) => x.id === slug)
  if (!p) return {}
  return { title: p.title, description: p.description, alternates: { canonical: `/work/${p.id}/` } }
}

/**
 * Case study template. Sections follow the canvas: cover, meta row, problem,
 * architecture, signature scene, results, decisions, next project.
 * Architecture, results and decisions fill in as each project is documented.
 */
export default async function CaseStudy({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const i = projects.findIndex((x) => x.id === slug)
  if (i === -1) notFound()
  const p = projects[i]
  const meta = projectMeta[p.id]
  const next = projects[(i + 1) % projects.length]

  return (
    <>
      <Header home={false} />
      <main id="main">
        <section className="container-site flex flex-col gap-6 pb-12 pt-10">
          <p className="label-mono text-xs text-muted">
            Case study · {[p.organization, p.period].filter(Boolean).join(" · ")}
          </p>
          <SplitLines as="h1" onScroll={false} className="max-w-[14ch] text-[clamp(48px,7vw,104px)] font-semibold leading-[0.92] tracking-[-0.045em]">
            {p.title}
          </SplitLines>
          <p className="max-w-[720px] text-xl leading-[1.45] text-ink-2">{p.subtitle}.</p>
        </section>

        <section aria-label={`Scene: ${meta.sceneTitle}`} className="container-site pb-16">
          <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-[20px] border border-hairline bg-card">
            <div aria-hidden>
              <ProjectShape shape={meta.shape} size={320} />
            </div>
            <p className="label-mono absolute bottom-5 left-6 right-6 text-muted">
              Scene · {meta.sceneTitle}
            </p>
          </div>
        </section>

        <section aria-label="Project facts" className="container-site pb-16">
          <Reveal stagger className="grid gap-x-8 gap-y-6 border-t border-ink/30 pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="label-mono mb-2 text-muted">Role</p>
              <p>{p.role}</p>
            </div>
            <div>
              <p className="label-mono mb-2 text-muted">Period</p>
              <p>{p.period}</p>
            </div>
            <div>
              <p className="label-mono mb-2 text-muted">Organisation</p>
              <p>{p.organization ?? "Independent"}</p>
            </div>
            <div>
              <p className="label-mono mb-2 text-muted">Stack</p>
              <p className="text-ink-2">{p.stack.join(", ")}</p>
            </div>
          </Reveal>
        </section>

        <section aria-labelledby="overview-h" className="container-site flex flex-wrap gap-8 pb-20">
          <h2 id="overview-h" className="label-mono shrink-0 basis-[200px] text-xs text-muted">Overview</h2>
          <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-10">
            <p className="text-[clamp(22px,2.4vw,32px)] font-medium leading-[1.25] tracking-[-0.02em]">{p.overview}</p>
            <Reveal as="ol" stagger className="flex flex-col">
              {p.highlights.map((h, n) => (
                <li key={n} className="grid grid-cols-[48px_1fr] gap-4 border-t border-hairline py-5 text-[17px] leading-normal">
                  <span className="label-mono pt-1 text-accent">{String(n + 1).padStart(2, "0")}</span>
                  <span className="text-ink-2">{h}</span>
                </li>
              ))}
            </Reveal>
            <p className="border-t border-ink/30 pt-5 text-ink-2">
              <b className="font-semibold text-ink">What it proves.</b> {meta.proves}
            </p>
          </div>
        </section>

        <section aria-label="Next project" className="container-site pb-24">
          <Link href={`/work/${next.id}/`} className="group flex flex-wrap items-end justify-between gap-6 border-t border-ink/30 pt-6">
            <span className="flex flex-col gap-2">
              <span className="label-mono text-muted">Next project</span>
              <span className="text-[clamp(36px,5vw,72px)] font-semibold leading-none tracking-[-0.04em] transition-colors duration-200 group-hover:text-accent">
                {next.title}
              </span>
            </span>
            <span aria-hidden className="text-4xl transition-transform duration-300 ease-ui group-hover:translate-x-2">→</span>
          </Link>
        </section>
      </main>
      <Footer />
    </>
  )
}
