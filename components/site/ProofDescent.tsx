"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { proof, type ProofMotion } from "@/lib/content"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { shouldLoadScene } from "@/lib/webgl"
import Proof from "./Proof"

/**
 * The descent after the cluster tour, carrying the results.
 *
 * With the 3D scene running this is a tall scroll box (#descent). SceneLayer maps it
 * to scene.descent: the camera sinks to the water and every dot spirals into the orb.
 * Meanwhile a sticky screen shows the five results one at a time, each with its own
 * scrubbed animation, alternating sides so the orb stays clear in the middle. Once the
 * orb has formed (and the camera has settled with it at the bottom of the screen) all
 * five fly out of the orb into one horizontal row above it.
 * Without WebGL or with reduced motion it is the plain <Proof /> grid.
 */

/** Scroll length of the descent; the stats play while the sticky screen is pinned (the last 4.2 screens). */
const HEIGHT = "h-[520vh]"
/** [start, end] of each result in the sticky screen's progress (0..1), one at a time. */
const WINDOWS: [number, number][] = [
  [0.02, 0.15],
  [0.16, 0.29],
  [0.3, 0.43],
  [0.44, 0.57],
  [0.58, 0.71],
]
/** Then all five gather into a row above the orb, and hold. */
const ROW: [number, number] = [0.72, 0.88]
const pad = (n: number) => String(n).padStart(2, "0")

function format(n: number, decimals = 0) {
  return decimals ? n.toFixed(decimals) : String(Math.round(n))
}

/** Split a value like "~10×" around its final number: ["~", "×"]. Copy stays in content.ts. */
function around(value: string, to = 0, decimals = 0): [string, string] {
  const n = format(to, decimals)
  const i = value.lastIndexOf(n)
  return i < 0 ? ["", ""] : [value.slice(0, i), value.slice(i + n.length)]
}

/** The big animated value for one result. Server text is the final value. */
function Value({ motion, value, to, decimals }: { motion: ProofMotion; value: string; to?: number; decimals?: number }) {
  const type = "font-semibold leading-[0.92] tracking-[-0.05em] tabular-nums"
  const big = `text-[clamp(64px,10.5vw,176px)] ${type}`
  const [before, after] = around(value, to, decimals)
  switch (motion) {
    case "zoom":
      return (
        <p data-value className={`${big} origin-left text-orb`}>
          {before}
          <span data-n>{format(to ?? 0)}</span>
          {after}
        </p>
      )
    case "streams":
      return (
        <p className={`${big} flex items-baseline gap-[0.18em]`}>
          <span data-one>{value.split("→")[0].trim()}</span>
          <span data-arrow className="inline-block origin-left text-[0.6em] text-muted">
            →
          </span>
          <span data-n className="text-orb">
            {format(to ?? 0)}
          </span>
        </p>
      )
    case "rise":
      return (
        <p className={big}>
          {[...value].map((ch, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <span data-ch className="inline-block text-orb">
                {ch}
              </span>
            </span>
          ))}
        </p>
      )
    case "countdown":
      return (
        <div className="flex flex-col gap-2">
          <p data-was className="label-mono text-sm text-muted">
            {before.trim()}
          </p>
          <p className={`${big} text-orb`}>
            <span data-n>{format(to ?? 0, decimals)}</span>
            {after}
          </p>
        </div>
      )
    case "team":
      return (
        <p data-value className={`text-[clamp(96px,16vw,260px)] ${type} text-orb`}>
          {before}
          <span data-n>{format(to ?? 0)}</span>
          {after}
        </p>
      )
  }
}

/** A small visual under some values that makes the number physical. */
function Visual({ motion, right }: { motion: ProofMotion; right: boolean }) {
  if (motion === "streams") {
    return (
      <div aria-hidden className={`grid w-fit grid-cols-[repeat(20,8px)] gap-[5px] ${right ? "md:self-end" : ""}`}>
        {Array.from({ length: 100 }, (_, i) => (
          <span key={i} data-dot className="size-2 rounded-full bg-accent" />
        ))}
      </div>
    )
  }
  if (motion === "rise") {
    return (
      <div aria-hidden className="flex w-[min(420px,80vw)] flex-col gap-2.5">
        <div className="flex items-center gap-3">
          <span className="label-mono w-20 shrink-0 text-muted">Before</span>
          <span className="h-2 w-[22%] rounded-full bg-faint" />
        </div>
        <div className="flex items-center gap-3">
          <span className="label-mono w-20 shrink-0 text-muted">Batched</span>
          <span data-bar className="h-2 w-[77%] origin-left rounded-full bg-orb" />
        </div>
      </div>
    )
  }
  if (motion === "countdown") {
    return (
      <div aria-hidden className="h-2 w-[min(420px,80vw)] overflow-hidden rounded-full bg-hairline">
        <span data-bar className="block h-full w-full origin-left rounded-full bg-orb" />
      </div>
    )
  }
  if (motion === "team") {
    return (
      <div aria-hidden className={`flex gap-3 ${right ? "md:self-end" : ""}`}>
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} data-person className="size-4 rounded-full bg-orb" />
        ))}
      </div>
    )
  }
  return null
}

export default function ProofDescent() {
  const [immersive, setImmersive] = useState(false)
  const root = useRef<HTMLElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLSpanElement>(null)

  useEffect(() => setImmersive(shouldLoadScene()), [])

  useLayoutEffect(() => {
    const el = root.current
    if (!immersive || !el) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } })
      const counter = (node: Element | null, from: number, to: number, decimals: number, at: number, dur: number) => {
        if (!node) return
        const o = { n: from }
        tl.fromTo(
          o,
          { n: from },
          {
            n: to,
            duration: dur,
            ease: "power2.out",
            onUpdate: () => {
              node.textContent = format(o.n, decimals)
            },
          },
          at,
        )
      }

      proof.forEach((p, i) => {
        const [a, b] = WINDOWS[i]
        const block = el.querySelector<HTMLElement>(`[data-stat="${i}"]`)
        if (!block) return
        const q = <T extends Element = HTMLElement>(sel: string) => block.querySelector<T>(sel)
        const qa = (sel: string) => block.querySelectorAll(sel)
        const right = i % 2 === 1
        tl.set(block, { autoAlpha: 1 }, a)
        tl.fromTo(q("[data-index]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.03 }, a)

        switch (p.motion) {
          case "zoom":
            // A punch-in: huge and blurred, settling hard while the count runs up.
            tl.fromTo(q("[data-value]"), { scale: 2.8, filter: "blur(28px)", autoAlpha: 0 }, { scale: 1, filter: "blur(0px)", autoAlpha: 1, duration: 0.09, ease: "power3.out" }, a)
            counter(q("[data-n]"), p.from ?? 0, p.to ?? 0, 0, a, 0.1)
            break
          case "streams":
            // One stream, then the arrow draws, then a hundred light up.
            tl.fromTo(q("[data-one]"), { x: right ? 60 : -60, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.03, ease: "power3.out" }, a)
            tl.fromTo(q("[data-arrow]"), { scaleX: 0, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 0.025 }, a + 0.02)
            tl.fromTo(q("[data-n]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, a + 0.04)
            counter(q("[data-n]"), p.from ?? 1, p.to ?? 100, 0, a + 0.04, 0.11)
            tl.fromTo(qa("[data-dot]"), { opacity: 0.1, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.006, stagger: 0.0011 }, a + 0.04)
            break
          case "rise":
            // Characters climb out of their masks; the batched bar outgrows the old one.
            tl.fromTo(qa("[data-ch]"), { yPercent: 115, rotate: 10 }, { yPercent: 0, rotate: 0, duration: 0.05, stagger: 0.014, ease: "power3.out" }, a)
            tl.fromTo(q("[data-bar]"), { scaleX: 0.28 }, { scaleX: 1, duration: 0.1, ease: "power2.inOut" }, a + 0.04)
            break
          case "countdown":
            // The query time counts down while its bar shrinks to 14%.
            tl.fromTo(q("[data-was]"), { autoAlpha: 0, x: right ? 30 : -30 }, { autoAlpha: 1, x: 0, duration: 0.03 }, a)
            counter(q("[data-n]"), p.from ?? 10, p.to ?? 1.4, p.decimals ?? 1, a + 0.01, 0.11)
            tl.fromTo(q("[data-bar]"), { scaleX: 1 }, { scaleX: 0.14, duration: 0.11, ease: "power2.out" }, a + 0.01)
            break
          case "team":
            // As the orb forms: the number resolves out of a blur, then six people join.
            tl.fromTo(q("[data-value]"), { autoAlpha: 0, filter: "blur(22px)", letterSpacing: "0.2em" }, { autoAlpha: 1, filter: "blur(0px)", letterSpacing: "-0.05em", duration: 0.08, ease: "power2.out" }, a)
            counter(q("[data-n]"), p.from ?? 0, p.to ?? 6, 0, a, 0.08)
            tl.fromTo(qa("[data-person]"), { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.02, stagger: 0.012, ease: "back.out(2.4)" }, a + 0.05)
            break
        }
        tl.fromTo(q("[data-label]"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.04, ease: "power2.out" }, a + 0.05)
        // Leave, sinking toward the orb, to make room for the next.
        tl.to(block, { autoAlpha: 0, y: 70, scale: 0.92, filter: "blur(8px)", duration: 0.035, ease: "power2.in" }, b - 0.035)
        tl.set(block, { y: 0, scale: 1, filter: "blur(0px)" }, b)
      })

      // The row: each result rises out of the orb (bottom centre of the screen) into its slot.
      const box = screen.current
      const fromOrb = (axis: "x" | "y") => (_: number, slot: Element) => {
        if (!box) return 0
        const c = box.getBoundingClientRect()
        const r = slot.getBoundingClientRect()
        return axis === "x" ? c.width / 2 - (r.left - c.left + r.width / 2) : c.height * 0.8 - (r.top - c.top + r.height / 2)
      }
      const [r0] = ROW
      tl.set("[data-row]", { autoAlpha: 1 }, r0)
      tl.fromTo("[data-rule]", { scaleX: 0 }, { scaleX: 1, duration: 0.08, ease: "power2.inOut" }, r0 + 0.04)
      tl.fromTo(
        "[data-slot]",
        { x: fromOrb("x"), y: fromOrb("y"), scale: 0.2, autoAlpha: 0, filter: "blur(12px)" },
        { x: 0, y: 0, scale: 1, autoAlpha: 1, filter: "blur(0px)", duration: 0.08, stagger: 0.018, ease: "power3.out" },
        r0,
      )
      tl.fromTo(rail.current, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
      tl.set({}, {}, 1)

      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        animation: tl,
        invalidateOnRefresh: true, // re-measure the orb-to-slot paths on resize
      })
    }, el)
    ScrollTrigger.sort()
    ScrollTrigger.refresh()
    return () => {
      ctx.revert()
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }
  }, [immersive])

  if (!immersive) return <Proof />

  return (
    <>
    <section ref={root} id="descent" aria-label="Results" className={`relative ${HEIGHT}`}>
      {/* Screen readers and search engines get the plain list. */}
      <ul className="sr-only">
        {proof.map((p) => (
          <li key={p.label}>
            {p.value} {p.label}
          </li>
        ))}
      </ul>
      <div ref={screen} aria-hidden className="sticky top-0 h-dvh overflow-hidden">
        {/* The closing row, above the orb. */}
        <div data-row className="invisible absolute inset-x-0 top-[9vh] md:top-[13vh]">
          <div className="container-site">
            <span data-rule className="block h-px origin-center bg-hairline" />
            <div className="grid grid-cols-2 gap-y-6 pt-5 sm:grid-cols-3 lg:grid-cols-5">
              {proof.map((p) => (
                <div key={p.label} data-slot className="flex flex-col gap-1.5 pr-5">
                  <span className="whitespace-nowrap text-[clamp(26px,2.7vw,42px)] font-semibold tracking-[-0.04em] tabular-nums">{p.value}</span>
                  <span className="text-sm leading-snug text-muted">{p.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        {proof.map((p, i) => {
          const right = i % 2 === 1
          return (
            <div
              key={p.label}
              data-stat={i}
              className={`invisible absolute inset-x-5 bottom-[10vh] isolate flex flex-col gap-5 md:inset-x-auto md:bottom-auto md:top-1/2 md:max-w-[min(640px,44vw)] md:-translate-y-1/2 ${
                right ? "md:right-[clamp(24px,6vw,110px)] md:items-end md:text-right" : "md:left-[clamp(24px,6vw,110px)]"
              }`}
            >
              {/* Soft dark pool behind the text so it reads over the rocks. */}
              <span className="pointer-events-none absolute -inset-x-20 -inset-y-16 -z-10 bg-[radial-gradient(closest-side,rgba(5,6,8,0.82),rgba(5,6,8,0.4)_60%,transparent)]" />
              <p data-index className="label-mono text-muted">
                Result {pad(i + 1)} / {pad(proof.length)}
              </p>
              <Value motion={p.motion} value={p.value} to={p.to} decimals={p.decimals} />
              <Visual motion={p.motion} right={right} />
              <p data-label className="max-w-[460px] text-[clamp(18px,1.6vw,24px)] leading-snug text-ink-2">
                {p.label}
              </p>
            </div>
          )
        })}
        <div className="absolute bottom-6 left-[clamp(20px,4vw,56px)] flex items-center gap-3">
          <span className="label-mono text-muted">Results</span>
          <span className="block h-px w-24 bg-hairline">
            <span ref={rail} className="block h-px origin-left bg-accent" />
          </span>
        </div>
      </div>
    </section>
    {/* Scroll room for the dive into the orb's reflection; Selected work arrives once it is done. */}
    <div id="dive" aria-hidden="true" className="h-[140vh]" />
    </>
  )
}
