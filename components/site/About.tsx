import { profile } from "@/lib/content"
import ScrubWords from "@/components/motion/ScrubWords"

export default function About() {
  return (
    <section aria-label="About" className="container-site flex flex-wrap gap-8 pb-24 pt-10">
      <p className="label-mono shrink-0 basis-[200px] text-xs text-muted">About</p>
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-7">
        <ScrubWords className="text-[clamp(26px,3vw,42px)] font-medium leading-[1.18] tracking-[-0.025em]">
          {profile.summary[0]}
        </ScrubWords>
        <p className="max-w-[720px] text-lg leading-normal text-ink-2">{profile.summary[2]}</p>
      </div>
    </section>
  )
}
