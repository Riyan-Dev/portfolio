"use client"

import { useEffect } from "react"
import Lenis from "lenis"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { prefersReducedMotion } from "@/lib/motion"
import { setLenis } from "@/lib/scene"

/** Lenis inertia scroll, driven by GSAP's ticker so ScrollTrigger stays in sync. Off for reduced motion. */
export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -16 } })
    setLenis(lenis)
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      setLenis(null)
      lenis.destroy()
    }
  }, [])
  return null
}
