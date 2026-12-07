import { experience } from "@/lib/content"
import Reveal from "@/components/motion/Reveal"
import SectionHead from "./SectionHead"
import TimeMachineLink from "./TimeMachineLink"

export default function Changelog() {
  const n = experience.length
  return (
    <section id="log" aria-labelledby="log-h" className="container-site scroll-mt-6 pb-28">
      <SectionHead id="log-h" index="03 / Experience" title="Changelog" />
      <Reveal as="ol" stagger className="flex flex-col">
        {experience.map((e, i) => (
          <li key={e.id} className="group flex flex-wrap gap-x-6 gap-y-1.5 border-b border-hairline py-5">
            <span className={`label-mono basis-14 text-[13px] ${i === 0 ? "text-accent" : "text-muted group-hover:text-accent"}`}>v{n - i}</span>
            <span className="label-mono basis-[200px] text-[13px] normal-case tracking-normal text-muted">{e.period}</span>
            <span className="min-w-0 flex-[1_1_300px] text-lg font-semibold">
              {e.role} · {e.company}
            </span>
            <span className="min-w-0 flex-[1_1_380px] text-[15px] leading-[1.45] text-ink-2">{e.summary}</span>
          </li>
        ))}
      </Reveal>
      <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[15px] text-muted">
        <span className="label-mono">This site has a changelog too</span>
        <TimeMachineLink className="font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors duration-200 hover:text-accent hover:decoration-accent">
          Visit portfolio v1 (2025–2026) in the time machine →
        </TimeMachineLink>
      </p>
    </section>
  )
}
