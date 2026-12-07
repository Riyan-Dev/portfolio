import AskBox from "./AskBox"
import HeroCloud from "./HeroCloud"
import Accent from "./Accent"
import SplitLines from "@/components/motion/SplitLines"

export default function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-title" className="container-site grid items-center gap-10 pb-10 pt-8 lg:grid-cols-12 lg:pt-12">
      <div className="flex min-w-0 flex-col gap-6 lg:col-span-6">
        <p className="label-mono text-xs text-muted">Lead Product Engineer · VisionRD</p>
        <SplitLines
          as="h1"
          id="hero-title"
          onScroll={false}
          className="text-[clamp(48px,6.4vw,92px)] font-semibold leading-[0.94] tracking-[-0.045em]"
        >
          I build AI systems that <Accent>hold up</Accent> in production.
        </SplitLines>
        <p className="max-w-[560px] text-[19px] leading-[1.45] text-ink-2">
          LLM gateways, retrieval and Text-to-SQL pipelines, real-time vision streaming, and the evaluation tooling behind the models.
        </p>
        <AskBox />
      </div>
      <HeroCloud className="lg:col-span-6" />
    </section>
  )
}
