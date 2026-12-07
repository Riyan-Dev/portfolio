"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { gsap } from "@/lib/gsap"
import { onTravel } from "@/lib/time-machine"

const FROM = 2026
const TO = 2025

/**
 * The rewind: an ink panel rises, the year counts back and a scrub line runs,
 * then the browser navigates to the archive (~1.1s). Mounted once in the layout.
 */
export default function TimeMachineOverlay() {
  const [href, setHref] = useState<string | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const year = useRef<HTMLSpanElement>(null)
  const line = useRef<HTMLDivElement>(null)

  useEffect(() => onTravel(setHref), [])

  // Coming back with the Back button restores this page from the bfcache with
  // the overlay still up. Clear it.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setHref(null)
    }
    window.addEventListener("pageshow", onShow)
    return () => window.removeEventListener("pageshow", onShow)
  }, [])

  useLayoutEffect(() => {
    if (!href || !panel.current || !year.current || !line.current) return
    const counter = { y: FROM }
    const tl = gsap.timeline({ onComplete: () => window.location.assign(href) })
    tl.fromTo(panel.current, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.45, ease: "expo.out" })
      .fromTo(line.current, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, 0.15)
      .to(
        counter,
        {
          y: TO,
          duration: 0.6,
          ease: "power2.inOut",
          onUpdate: () => {
            if (year.current) year.current.textContent = String(Math.round(counter.y))
          },
        },
        0.15,
      )
      .to({}, { duration: 0.15 })
    return () => {
      tl.kill()
    }
  }, [href])

  if (!href) return null

  return (
    <div
      ref={panel}
      role="status"
      aria-live="assertive"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-paper text-ink"
    >
      <p className="label-mono text-muted">Time machine · rewinding to v1</p>
      <span ref={year} className="text-[clamp(96px,18vw,240px)] font-semibold leading-none tracking-[-0.05em] tabular-nums">
        {FROM}
      </span>
      <div className="h-px w-[min(420px,70vw)] bg-hairline">
        <div ref={line} className="h-px origin-left bg-accent" />
      </div>
      <span className="sr-only">Opening the archived 2025 portfolio.</span>
    </div>
  )
}
