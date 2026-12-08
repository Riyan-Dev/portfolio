"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"
import { gsap } from "@/lib/gsap"
import { prefersReducedMotion } from "@/lib/motion"

/**
 * Entrance for the About stack, once per group as it scrolls in: the tiles flip up one
 * after another, each logo draws its outline and then fills, and the group's count ticks
 * up. Everything is visible in the server HTML; the hidden start state is set here.
 */
export default function StackMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>("[data-stack-row]").forEach((row) => {
        const tiles = row.querySelectorAll<HTMLElement>("[data-tile]")
        const strokes = Array.from(row.querySelectorAll<SVGPathElement>("[data-draw]"))
        const fills = row.querySelectorAll<SVGPathElement>("[data-fill]")
        const monos = row.querySelectorAll<HTMLElement>("[data-mono]")
        const count = row.querySelector<HTMLElement>("[data-count]")

        strokes.forEach((p) => {
          const len = p.getTotalLength()
          gsap.set(p, { strokeDasharray: len + 1, strokeDashoffset: len + 1 })
        })
        gsap.set(fills, { fillOpacity: 0 })
        gsap.set(tiles, { autoAlpha: 0, y: 34, rotateX: -60, transformPerspective: 800, transformOrigin: "50% 100%" })
        gsap.set(monos, { autoAlpha: 0, scale: 0.6 })

        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 82%", once: true } })
        tl.to(tiles, { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.9, ease: "expo.out", stagger: 0.05 }, 0)
        tl.to(strokes, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut", stagger: 0.04 }, 0.15)
        tl.to(fills, { fillOpacity: 1, duration: 0.6, ease: "power1.out", stagger: 0.05 }, 0.85)
        tl.to(monos, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "back.out(2)", stagger: 0.05 }, 0.4)
        if (count) {
          const n = Number(count.textContent) || 0
          const c = { v: 0 }
          count.textContent = "0"
          tl.to(c, { v: n, duration: 0.9, ease: "power2.out", onUpdate: () => { count.textContent = String(Math.round(c.v)) } }, 0)
        }
        // Drop the dash setup once drawn, so hover and resize never show a half-drawn edge.
        tl.add(() => gsap.set(strokes, { clearProps: "strokeDasharray,strokeDashoffset" }))
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
