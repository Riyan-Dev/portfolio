import SplitLines from "@/components/motion/SplitLines"

/** Rule, big title, and a mono index line. Shared by every home section. */
export default function SectionHead({ id, title, index }: { id: string; title: React.ReactNode; index: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-ink/30 pt-5">
      <SplitLines as="h2" id={id} className="text-[clamp(36px,4vw,56px)] font-semibold leading-none tracking-[-0.04em]">
        {title}
      </SplitLines>
      <p className="label-mono text-muted">{index}</p>
    </div>
  )
}
