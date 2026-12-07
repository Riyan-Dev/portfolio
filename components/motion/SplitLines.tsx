"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"
import { gsap, SplitText } from "@/lib/gsap"
import { duration, ease, prefersReducedMotion, stagger } from "@/lib/motion"

/**
 * Headline whose lines rise from behind a mask. Re-splits on resize (autoSplit),
 * so line breaks stay correct at every width. Renders a plain h1/h2 for crawlers.
 */
export default function SplitLines({
  as: Tag = "h2",
  className,
  id,
  children,
  onScroll = true,
}: {
  as?: "h1" | "h2" | "h3"
  className?: string
  id?: string
  children: ReactNode
  /** false: play on load (hero). true: play when scrolled into view. */
  onScroll?: boolean
}) {
  const ref = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    let split: SplitText | undefined
    const run = () => {
      split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 105,
            duration: duration.move,
            ease: ease.expoOut,
            stagger: stagger.lines,
            scrollTrigger: onScroll ? { trigger: el, start: "top 88%", once: true } : undefined,
            delay: onScroll ? 0 : 0.1,
          })
        },
      })
    }
    // Wait for web fonts so lines are measured with the real metrics.
    if (document.fonts?.status === "loaded") run()
    else document.fonts?.ready.then(run)
    return () => split?.revert()
  }, [onScroll])

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  )
}
