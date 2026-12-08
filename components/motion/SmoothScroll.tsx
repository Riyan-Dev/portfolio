"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { prefersReducedMotion } from "@/lib/motion"
import { setLenis } from "@/lib/scene"

/** Lenis inertia scroll, driven by GSAP's ticker so ScrollTrigger stays in sync. Off for reduced motion. */
export default function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null)
  const pathname = usePathname()
  const first = useRef(true)

  useEffect(() => {
    // Pinned, scroll-driven pages restore badly: always start a page at the top.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual"
    if (prefersReducedMotion()) return
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -16 } })
    lenisRef.current = lenis
    setLenis(lenis)
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenisRef.current = null
      setLenis(null)
      lenis.destroy()
    }
  }, [])

  // A new page starts at the top. Lenis keeps its own scroll target across client-side
  // navigations, so without this the next page opens wherever the last one was left
  // (and glides there). Links to an anchor (#work) keep their own scrolling.
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (window.location.hash) return
    const toTop = () => {
      lenisRef.current?.scrollTo(0, { immediate: true, force: true })
      window.scrollTo(0, 0)
    }
    toTop()
    const raf = requestAnimationFrame(() => {
      toTop()
      ScrollTrigger.refresh()
    })
    return () => cancelAnimationFrame(raf)
  }, [pathname])

  return null
}
