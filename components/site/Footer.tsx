import { profile } from "@/lib/content"
import { withBase } from "@/lib/site"
import Accent from "./Accent"
import TimeMachineLink from "./TimeMachineLink"
import { siteVersions } from "@/lib/content"

export default function Footer({ cta = true }: { cta?: boolean }) {
  return (
    <footer
      id={cta ? "contact" : undefined}
      className="relative z-10 scroll-mt-0 border-t border-hairline text-ink"
    >
      <div className={`container-site flex flex-col gap-12 pb-8 ${cta ? "pt-24" : "pt-16"}`}>
        {cta && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-10">
              <h2 className="min-w-0 flex-[1_1_560px] text-[clamp(44px,6vw,88px)] font-semibold leading-[0.95] tracking-[-0.045em]">
                Let’s build something that <Accent>ships.</Accent>
              </h2>
              <div className="flex flex-[0_1_380px] flex-col gap-3">
                <a
                  href={profile.calendly}
                  className="flex items-center justify-between rounded-full bg-orb px-[22px] py-[18px] font-semibold"
                >
                  Book a 15-min call <span aria-hidden>→</span>
                </a>
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center justify-between rounded-full border border-[#3a4050] px-[22px] py-[17px] transition-colors duration-200 ease-ui hover:border-ink"
                >
                  {profile.email} <span aria-hidden>→</span>
                </a>
              </div>
            </div>

            <div aria-hidden className="relative h-[220px] border-y border-hairline">
              <div
                className="dot-cluster absolute left-1/2 top-1/2 size-[200px] -translate-x-1/2 -translate-y-1/2"
                style={{ "--dot": "var(--color-accent)", "--gap": "7px", "--core": "25%" } as React.CSSProperties}
              />
            </div>

          </>
        )}

        <ul className="flex flex-wrap gap-x-8 gap-y-3">
          <li><a href={profile.linkedin} className="hover:text-accent">LinkedIn ↗</a></li>
          <li><a href={profile.github} className="hover:text-accent">GitHub ↗</a></li>
          <li><a href={withBase(profile.cv)} className="hover:text-accent">CV (PDF) ↗</a></li>
        </ul>

        <p aria-hidden className="select-none text-[clamp(88px,20vw,300px)] font-semibold leading-[0.8] tracking-[-0.06em] pb-[0.14em]">
          Riyan
        </p>

        <div className="label-mono flex flex-wrap items-center justify-between gap-3 text-muted">
          <span>© {new Date().getFullYear()} {profile.name} · Islamabad</span>
          <span>
            {siteVersions[0].version} · {siteVersions[0].name} · Next.js, three.js, GSAP
          </span>
          <TimeMachineLink className="rounded-full border border-[#3a4050] px-3.5 py-2 text-ink transition-colors duration-200 ease-ui hover:border-ink">
            ← Time machine: {siteVersions[1].version}, {siteVersions[1].period.replace(" – ", "–")}
          </TimeMachineLink>
        </div>
      </div>
    </footer>
  )
}
