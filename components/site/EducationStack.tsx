import { profile, skills } from "@/lib/content"
import Reveal from "@/components/motion/Reveal"

export default function EducationStack() {
  const { education } = profile
  return (
    <section aria-label="Education and stack" className="container-site pb-28">
      <Reveal stagger className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3.5 rounded-[20px] bg-card p-8">
          <p className="label-mono text-muted">04 / Education</p>
          <h3 className="text-[28px] font-semibold leading-tight tracking-[-0.03em]">{education.school}</h3>
          <p className="text-ink-2">
            {education.degree} · {education.period}
          </p>
          <p className="leading-normal text-ink-2">{education.honors.split(", ").join(" · ")}</p>
        </div>
        <div className="flex flex-col gap-3 rounded-[20px] bg-card p-8 text-sm leading-normal">
          <p className="label-mono text-muted">05 / Stack</p>
          {Object.entries(skills).map(([group, items]) => (
            <p key={group}>
              <b className="font-semibold">{group}</b> <span className="text-ink-2">{items.join(", ")}</span>
            </p>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
