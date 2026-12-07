import { expertise } from "@/lib/content"
import Reveal from "@/components/motion/Reveal"
import SectionHead from "./SectionHead"
import Accent from "./Accent"
import ClustersLayout from "./ClustersLayout"

// Glyph density per area, so the six cards read as six different clusters.
const GAP = ["7px", "7px", "9px", "6px", "8px", "10px"]

export default function Clusters() {
  const grid = (
    <Reveal stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {expertise.map((x, i) => (
        <article key={x.id} className="group flex flex-col gap-3 rounded-2xl bg-card p-6">
          <div
            aria-hidden
            className="dot-cluster size-[72px] group-hover:[--dot:var(--color-accent)]"
            style={{ "--gap": GAP[i], "--core": "30%" } as React.CSSProperties}
          />
          <span className="label-mono text-muted">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="text-[22px] font-semibold tracking-[-0.02em]">{x.title}</h3>
          <p className="text-[15px] leading-normal text-ink-2">{x.description}</p>
        </article>
      ))}
    </Reveal>
  )

  return (
    <section id="clusters" aria-labelledby="clusters-h" className="container-site scroll-mt-6 pb-28">
      <SectionHead id="clusters-h" index="01 / What I work on" title={<>Six clusters, <Accent>one</Accent> engineer.</>} />
      <ClustersLayout items={expertise} grid={grid} />
    </section>
  )
}
