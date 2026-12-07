import Link from "next/link"
import Header from "@/components/site/Header"

export default function NotFound() {
  return (
    <>
      <Header home={false} />
      <main id="main" className="container-site flex min-h-[70dvh] flex-col justify-center gap-6 py-20">
        <p className="label-mono text-muted">404 · cosine 0.00</p>
        <h1 className="text-[clamp(48px,8vw,120px)] font-semibold leading-[0.92] tracking-[-0.045em]">
          Vector not <span className="font-serif font-normal italic text-accent">found.</span>
        </h1>
        <p className="max-w-[560px] text-lg text-ink-2">Nothing in the index is close to this address.</p>
        <Link href="/#ask" className="w-fit rounded-full bg-orb px-6 py-3.5 font-semibold">
          Ask my work instead →
        </Link>
      </main>
    </>
  )
}
