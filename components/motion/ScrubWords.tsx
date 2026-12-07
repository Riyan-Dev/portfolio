"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"
import { gsap, SplitText } from "@/lib/gsap"
import { prefersReducedMotion } from "@/lib/motion"

/** Paragraph whose words go from faint to ink as you scroll through it (scrubbed, linear). */
export default function ScrubWords({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const split = SplitText.create(el, { type: "words" })
    const tween = gsap.fromTo(
      split.words,
      { color: "#3a404d" },
      {
        color: "#eef0f3",
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
      },
    )
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      split.revert()
    }
  }, [])

  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  )
}
