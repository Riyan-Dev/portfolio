import { proof } from "@/lib/content"
import Reveal from "@/components/motion/Reveal"

/** The results as a plain grid: what visitors without WebGL (or with reduced motion) get. */
export default function Proof() {
  return (
    <section id="results" aria-label="Results" className="container-site pb-24 pt-6">
      <Reveal stagger className="grid grid-cols-2 border-t border-ink/30 sm:grid-cols-3 lg:grid-cols-5">
        {proof.map((p) => (
          <div key={p.label} className="flex flex-col gap-1.5 pr-5 pt-5">
            <span className="text-[clamp(32px,3.2vw,44px)] font-semibold tracking-[-0.04em] tabular-nums">{p.value}</span>
            <span className="text-sm leading-snug text-muted">{p.label}</span>
          </div>
        ))}
      </Reveal>
    </section>
  )
}
