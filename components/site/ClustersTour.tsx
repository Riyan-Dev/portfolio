"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { duration, ease } from "@/lib/motion"
import { scene, scrollToY, tourPosition } from "@/lib/scene"

type Item = { id: string; title: string; description: string }
const pad = (n: number) => String(n).padStart(2, "0")

/**
 * Desktop cluster tour: the block is pinned for three screens while the camera
 * flies to each of the six clusters (PointCloud reads scene.tourPos). The step
 * list doubles as navigation: each button scrolls to its stop.
 */
export default function ClustersTour({ items }: { items: Item[] }) {
  const root = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const pin = useRef<ScrollTrigger | null>(null)
  const [stop, setStop] = useState(0)
  const last = items.length - 1

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    scene.tourEnabled = true
    const ctx = gsap.context(() => {
      const enter = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "top top",
        onUpdate: (s) => {
          scene.tourIn = s.progress
        },
      })
      pin.current = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: `+=${last * 60}%`,
        pin: true,
        onUpdate: (s) => {
          scene.tourPos = tourPosition(s.progress, items.length)
          const n = Math.round(scene.tourPos)
          setStop((prev) => (prev === n ? prev : n))
        },
      })
      // Not a selector: this context is scoped to the tour root.
      const out = ScrollTrigger.create({
        trigger: document.getElementById("work"),
        start: "top bottom",
        end: "top 40%",
        onUpdate: (s) => {
          scene.tourOut = s.progress
        },
      })
      scene.tourIn = enter.progress
      scene.tourPos = tourPosition(pin.current.progress, items.length)
      scene.tourOut = out.progress
    }, el)
    ScrollTrigger.sort()
    ScrollTrigger.refresh()
    return () => {
      ctx.revert()
      scene.tourEnabled = false
      scene.tourIn = 0
      scene.tourPos = 0
      scene.tourOut = 0
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }
  }, [items.length, last])

  // Swap the detail card when the stop changes.
  useLayoutEffect(() => {
    const el = card.current
    if (!el) return
    const t = gsap.fromTo(
      el.children,
      { y: 16, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: duration.reveal * 0.7, ease: ease.expoOut, stagger: 0.05 },
    )
    return () => {
      t.kill()
    }
  }, [stop])

  const go = (i: number) => {
    const s = pin.current
    if (!s) return
    scrollToY(s.start + ((s.end - s.start) * i) / last)
  }

  const current = items[stop]

  return (
    <div ref={root} id="clusters-tour" className="grid h-dvh grid-cols-12 items-center gap-8">
      <div className="col-span-5 flex flex-col gap-8">
        <p className="label-mono text-muted">
          <span className="text-accent">{pad(stop + 1)}</span> / {pad(items.length)}
        </p>
        <div ref={card} className="flex min-h-[190px] flex-col gap-4">
          <h3 className="text-[44px] font-semibold leading-none tracking-[-0.035em]">{current.title}</h3>
          <p className="max-w-[460px] text-lg leading-normal text-ink-2">{current.description}</p>
        </div>
        <ol className="border-t border-hairline" aria-label="Clusters">
          {items.map((x, i) => (
            <li key={x.id}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === stop ? "step" : undefined}
                className={`flex w-full items-baseline gap-4 border-b border-hairline py-3 text-left transition-colors duration-200 ease-ui hover:text-accent ${
                  i === stop ? "text-ink" : "text-muted"
                }`}
              >
                <span className={`label-mono ${i === stop ? "text-accent" : ""}`}>{pad(i + 1)}</span>
                <span className="text-[15px] font-medium">{x.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div id="clusters-stage" aria-hidden="true" className="col-span-7 h-[78vh]" />
    </div>
  )
}
