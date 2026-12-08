"use client"

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { prefersReducedMotion } from "@/lib/motion"
import SkillVisual from "./SkillVisual"

type Skill = { verb: string; noun: string; proof: string; visual?: string }

const pad = (n: number) => String(n).padStart(2, "0")

/** Resting tilt of each card while it waits in the stack. */
const TILT = [0, -3, 2.5, -2, 2, -1.5]

function Card({ s, i, deck }: { s: Skill; i: number; deck: boolean }) {
  return (
    <article
      data-card
      className={`group relative flex flex-col justify-between gap-8 bg-card p-7 transition-colors duration-300 ease-ui [clip-path:polygon(0_0,calc(100%-28px)_0,100%_28px,100%_100%,0_100%)] hover:bg-[#121522] ${
        deck ? "min-h-[350px] [grid-area:1/1] md:min-h-[410px] md:p-9" : "min-h-[310px]"
      }`}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 border border-hairline transition-colors duration-300 group-hover:border-accent/50" />
      <div className="flex items-center justify-between">
        <span className="label-mono text-muted">{pad(i + 1)}</span>
        <span aria-hidden className="size-2 rounded-full bg-faint transition-colors duration-300 group-hover:bg-orb-pink" />
      </div>
      <div className="flex flex-col gap-4">
        <h3 className="flex flex-col leading-[0.95]">
          <span className={`text-orb font-serif italic ${deck ? "text-[clamp(40px,4.4vw,60px)]" : "text-[clamp(34px,3.2vw,46px)]"}`}>{s.verb}</span>
          <span className={`font-semibold uppercase tracking-[-0.03em] ${deck ? "text-[clamp(34px,3.8vw,52px)]" : "text-[clamp(30px,2.8vw,40px)]"}`}>{s.noun}</span>
        </h3>
        <p className={`leading-normal text-ink-2 ${deck ? "max-w-[36ch] text-[17px]" : ""}`}>{s.proof}</p>
      </div>
      {s.visual && (
        <SkillVisual
          kind={s.visual}
          className={`pointer-events-none absolute ${deck ? "right-6 top-14 w-[46%] max-w-[250px] md:right-9 md:top-16" : "right-6 top-14 w-[42%] max-w-[200px]"}`}
        />
      )}
      {/* Shade for cards further down the stack. */}
      {deck && <span aria-hidden data-shade className="pointer-events-none absolute inset-0 bg-paper opacity-0" />}
    </article>
  )
}

/**
 * "How I work": the soft-skill cards as a deck. The section pins; each step of scroll
 * throws the top card off the page (up and away, tilting left or right in turn) while
 * the rest of the stack steps forward. An index beside the deck tracks the top card.
 * Server HTML (and reduced motion) is the plain grid of cards.
 */
export default function SoftSkillsDeck({ head, skills }: { head: ReactNode; skills: Skill[] }) {
  const [deck, setDeck] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!prefersReducedMotion()) setDeck(true)
  }, [])

  useLayoutEffect(() => {
    const el = root.current
    if (!deck || !el) return
    const n = skills.length
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", el)
      const shades = cards.map((c) => c.querySelector<HTMLElement>("[data-shade]"))
      const marks = gsap.utils.toArray<HTMLElement>("[data-mark]", el)
      const counter = el.querySelector<HTMLElement>("[data-counter]")
      const bar = el.querySelector<HTMLElement>("[data-bar]")

      // Card j sitting d places below the top.
      const at = (d: number) => ({
        y: d * 24,
        scale: 1 - d * 0.05,
        rotation: TILT[d % TILT.length],
        autoAlpha: d > 3 ? 0 : 1,
      })
      const shadeAt = (d: number) => (d === 0 ? 0 : Math.min(0.3 + d * 0.15, 0.8))

      cards.forEach((c, i) => {
        gsap.set(c, { ...at(i), zIndex: n - i, transformOrigin: "50% 100%" })
        if (shades[i]) gsap.set(shades[i], { opacity: shadeAt(i) })
      })

      let shown = -1
      const show = (k: number) => {
        if (k === shown) return
        shown = k
        marks.forEach((m, i) => m.toggleAttribute("data-on", i === k))
        if (counter) counter.textContent = pad(k + 1)
      }
      show(0)

      const tl = gsap.timeline({
        defaults: { duration: 1 },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${(n - 1) * window.innerHeight * 0.75}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            show(Math.min(n - 1, Math.floor(st.progress * (n - 1) + 0.35)))
            if (bar) bar.style.transform = `scaleX(${st.progress})`
          },
        },
      })
      for (let k = 0; k < n - 1; k++) {
        const dir = k % 2 ? 1 : -1
        // The top card is thrown off the page…
        tl.to(cards[k], { y: () => -(window.innerHeight * 1.15), x: dir * 160, rotation: dir * 16, ease: "power2.in" }, k)
        // …and the rest step forward one place.
        for (let j = k + 1; j < n; j++) {
          tl.to(cards[j], { ...at(j - k - 1), ease: "power2.out" }, k)
          if (shades[j]) tl.to(shades[j], { opacity: shadeAt(j - k - 1), ease: "power2.out" }, k)
        }
      }
      tl.to({}, { duration: 0.35 })
    }, el)
    ScrollTrigger.sort()
    ScrollTrigger.refresh()
    return () => {
      ctx.revert()
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }
  }, [deck, skills.length])

  if (!deck)
    return (
      <div className="container-site flex flex-col gap-14 py-24">
        {head}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((s, i) => (
            <Card key={s.noun} s={s} i={i} deck={false} />
          ))}
        </div>
      </div>
    )

  return (
    <div ref={root} className="container-site flex min-h-dvh flex-col justify-center gap-10 py-16 md:gap-14">
      {head}
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,560px)] md:gap-16">
        {/* Index: which card is on top. */}
        <div className="flex flex-col gap-6">
          <ol className="hidden flex-col gap-2 md:flex">
            {skills.map((s, i) => (
              <li
                key={s.noun}
                data-mark
                className="group/mark flex items-baseline gap-4 text-muted transition-colors duration-300 data-[on]:text-ink"
              >
                <span className="label-mono w-6">{pad(i + 1)}</span>
                <span className="font-serif text-[22px] italic transition-transform duration-300 ease-ui group-data-[on]/mark:translate-x-2">{s.verb}</span>
                <span className="text-[15px] font-semibold uppercase tracking-[-0.01em]">{s.noun}</span>
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-4">
            <span className="label-mono text-ink">
              <span data-counter>01</span>
              <span className="text-muted"> / {pad(skills.length)}</span>
            </span>
            <span className="relative h-px w-40 overflow-hidden bg-hairline">
              <span data-bar className="absolute inset-0 origin-left scale-x-0 bg-ink" />
            </span>
          </div>
        </div>
        {/* The deck: every card in one grid cell, so the stack is as tall as the tallest card. */}
        <div className="grid">
          {skills.map((s, i) => (
            <Card key={s.noun} s={s} i={i} deck />
          ))}
        </div>
      </div>
    </div>
  )
}
