import Accent from "@/components/site/Accent"
import Reveal from "@/components/motion/Reveal"
import ScrubWords from "@/components/motion/ScrubWords"
import { aboutPage, profile } from "@/lib/content"
import { techGroups } from "@/lib/about"
import { iconId, techIcon } from "@/lib/tech-icons"
import StackMotion from "./StackMotion"
import SoftSkillsDeck from "./SoftSkillsDeck"
import { withBase } from "@/lib/site"

const pad = (n: number) => String(n).padStart(2, "0")

function Head({ index, label, children }: { index: number; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 border-t border-ink/30 pt-6">
      <p className="label-mono text-muted">
        {pad(index)} / {label}
      </p>
      <h2 className="max-w-[900px] text-[clamp(40px,6vw,88px)] font-semibold leading-[0.95] tracking-[-0.045em]">{children}</h2>
    </div>
  )
}

/** After the hero: the "message", in his own words (from profile.summary). */
export function AboutMessage() {
  return (
    <section aria-label="In my words" className="container-site relative z-10 flex flex-wrap gap-8 py-28">
      <p className="label-mono shrink-0 basis-[200px] text-muted">{aboutPage.message}</p>
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-8">
        <ScrubWords className="text-[clamp(26px,3vw,42px)] font-medium leading-[1.18] tracking-[-0.025em]">{profile.summary[0]}</ScrubWords>
        {profile.summary.slice(1).map((p) => (
          <p key={p.slice(0, 24)} className="max-w-[760px] text-lg leading-normal text-ink-2">
            {p}
          </p>
        ))}
      </div>
    </section>
  )
}

/** Every tool named anywhere in the content, by group. */
/** A tool's logo: brand mark, line glyph, or a two-letter tile (see lib/tech-icons.ts). */
function TechLogo({ name, size }: { name: string; size: number }) {
  const icon = techIcon(name)
  if (icon.kind === "brand")
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
        <path data-draw data-fill d={icon.path} fill="currentColor" stroke="currentColor" strokeWidth={0.3} strokeLinejoin="round" />
      </svg>
    )
  if (icon.kind === "glyph")
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {icon.paths.map((d) => (
          <path key={d} data-draw d={d} />
        ))}
      </svg>
    )
  return (
    <span data-mono aria-hidden className="inline-flex items-center justify-center font-mono font-semibold tracking-[-0.04em]" style={{ width: size, height: size, fontSize: size * 0.62 }}>
      {icon.text}
    </span>
  )
}

const hoverOf = (name: string) => {
  const icon = techIcon(name)
  return icon.kind === "brand" ? icon.hover : "var(--color-ink)"
}

export function AboutStack() {
  const groups = techGroups()
  const total = groups.reduce((n, g) => n + g.items.length, 0)
  const brands = groups.flatMap((g) => g.items).filter((t) => techIcon(t).kind === "brand")
  return (
    <section aria-labelledby="stack-title" className="container-site flex flex-col gap-14 py-24">
      <div id="stack-title">
        <Head index={1} label={`Stack · ${total} tools`}>
          Everything I <Accent>build</Accent> with
        </Head>
      </div>

      {/* Every logo drifting past, after the partner strip on the reference. Decorative. */}
      <div aria-hidden className="stack-marquee-wrap overflow-hidden py-2">
        <div className="stack-marquee flex w-max items-center gap-14 pr-14 text-faint">
          {[...brands, ...brands].map((t, i) => (
            <svg key={`${t}-${i}`} viewBox="0 0 24 24" width={34} height={34} className="shrink-0">
              <use href={`${withBase("/about/stack-icons.svg")}#${iconId(t)}`} />
            </svg>
          ))}
        </div>
      </div>

      <StackMotion className="flex flex-col">
        {groups.map((g, i) => (
          <div key={g.group} data-stack-row className="grid gap-6 border-b border-hairline py-9 md:grid-cols-[minmax(220px,1fr)_2fr]">
            <div className="flex items-baseline gap-4">
              <span className="label-mono text-muted">{pad(i + 1)}</span>
              <h3 className="text-[clamp(22px,2.2vw,30px)] font-semibold leading-tight tracking-[-0.02em]">{g.group}</h3>
              <span data-count className="label-mono text-faint">
                {g.items.length}
              </span>
            </div>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(98px,1fr))] gap-2.5">
              {g.items.map((t) => (
                <li key={t} data-tile>
                  <div
                    className="group flex aspect-square flex-col items-center justify-center gap-3 rounded-2xl border border-hairline bg-card/50 px-2 text-center transition-[transform,border-color,background-color] duration-300 ease-ui hover:-translate-y-1 hover:border-ink/25 hover:bg-card"
                    style={{ ["--brand" as string]: hoverOf(t) }}
                  >
                    <span className="text-ink-2 transition-[color,transform] duration-300 ease-ui group-hover:scale-110 group-hover:text-[var(--brand)]">
                      <TechLogo name={t} size={30} />
                    </span>
                    <span className="text-[12.5px] leading-tight text-muted transition-colors duration-300 group-hover:text-ink">{t}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </StackMotion>
    </section>
  )
}

/** Soft skills as word pairs, each with the fact behind it: a deck thrown card by card (SoftSkillsDeck). */
export function AboutSoftSkills() {
  return (
    <section aria-labelledby="soft-title">
      <SoftSkillsDeck
        skills={aboutPage.softSkills}
        head={
          <div id="soft-title">
            <Head index={2} label="Soft skills">
              How I <Accent>work</Accent>
            </Head>
          </div>
        }
      />
    </section>
  )
}

/** Education, with the numbers from profile.education. */
export function AboutEducation() {
  const e = profile.education
  const honors = e.honors.split(", ")
  const cgpa = honors.find((h) => /CGPA/i.test(h))
  const rest = honors.filter((h) => h !== cgpa)
  return (
    <section aria-labelledby="edu-title" className="container-site flex flex-col gap-14 pb-32 pt-24">
      <div id="edu-title">
        <Head index={3} label="Education">
          Where I <Accent>learned</Accent>
        </Head>
      </div>
      <Reveal className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col justify-between gap-10 rounded-[20px] border border-hairline bg-card p-8 md:p-10">
          <div className="flex flex-col gap-3">
            <p className="label-mono text-muted">{e.period.replace(" - ", " – ")}</p>
            <h3 className="text-[clamp(32px,3.6vw,52px)] font-semibold leading-[0.98] tracking-[-0.04em]">{e.school}</h3>
            <p className="text-lg text-ink-2">{e.degree}</p>
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {rest.map((h) => (
              <li key={h} className="rounded-full border border-hairline px-4 py-2 text-[15px] text-ink-2">
                {h}
              </li>
            ))}
          </ul>
        </div>
        {cgpa && (
          <div className="flex flex-col justify-end gap-3 rounded-[20px] border border-hairline bg-card p-8 md:p-10">
            <p className="label-mono text-muted">Final grade</p>
            <p className="text-orb text-[clamp(88px,11vw,168px)] font-semibold leading-[0.85] tracking-[-0.06em] tabular-nums">{cgpa.split(" ")[0]}</p>
            <p className="text-ink-2">{cgpa.split(" ").slice(1).join(" ")} · {e.degree}</p>
          </div>
        )}
      </Reveal>
    </section>
  )
}
