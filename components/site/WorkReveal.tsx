"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"
import { gsap } from "@/lib/gsap"
import { prefersReducedMotion } from "@/lib/motion"

/**
 * Selected work's entrance. It plays once the camera has finished diving into the
 * orb's reflection (the section only starts entering after the dive), so it can be
 * a bigger moment than the usual rise: cards surface out of the water, blurred and
 * tilted back, then settle; their artwork follows; the list slides in row by row.
 * Content is fully visible in the server HTML; hidden states are set in the browser only.
 *
 * Mark targets with data-reveal="lead" | "card" | "row" and data-reveal-art.
 */
export default function WorkReveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const surface = { y: 110, scale: 0.92, rotateX: 10, filter: "blur(16px)", autoAlpha: 0, transformPerspective: 1200, transformOrigin: "50% 100%" }
      const settle = { y: 0, scale: 1, rotateX: 0, filter: "blur(0px)", autoAlpha: 1, duration: 1.3, ease: "expo.out" }

      const lead = el.querySelector("[data-reveal='lead']")
      const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal='card']"))
      const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal='row']"))

      if (lead) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: lead, start: "top 88%", once: true } })
        tl.from(lead, surface).to(lead, settle, 0)
        tl.from(lead.querySelectorAll("[data-reveal-art]"), { scale: 0.4, rotate: -30, autoAlpha: 0, duration: 1.4, ease: "expo.out" }, 0.25)
        tl.from(lead.querySelectorAll("[data-reveal-text] > *"), { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "expo.out" }, 0.35)
      }
      if (cards.length) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: cards[0], start: "top 90%", once: true } })
        cards.forEach((card, i) => {
          tl.fromTo(card, { ...surface, x: i % 2 ? 50 : -50 }, { ...settle, x: 0 }, i * 0.16)
          tl.from(card.querySelectorAll("[data-reveal-art]"), { scale: 0.5, autoAlpha: 0, duration: 1.2, ease: "expo.out" }, i * 0.16 + 0.25)
        })
      }
      if (rows.length) {
        gsap.from(rows, {
          x: -48,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.09,
          ease: "expo.out",
          scrollTrigger: { trigger: rows[0], start: "top 92%", once: true },
        })
      }
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
