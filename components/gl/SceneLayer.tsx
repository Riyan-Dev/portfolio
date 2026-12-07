"use client"

import dynamic from "next/dynamic"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { clusters } from "@/lib/clusters"
import { useFocus } from "@/lib/focus-store"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { announceSceneReady, scene } from "@/lib/scene"
import { pointCount, shouldLoadScene } from "@/lib/webgl"

const LatentCanvas = dynamic(() => import("./LatentCanvas"), { ssr: false })

/**
 * The persistent WebGL layer: one fixed, full-viewport canvas behind the page,
 * holding the cave (rocks on the sides and bottom) and the point cloud.
 * Loads on idle, only with WebGL and without reduced motion. Scroll positions
 * are written into `scene` here and in ClustersTour; PointCloud reads them.
 */
export default function SceneLayer() {
  const [count, setCount] = useState<number | null>(null)
  const [mobile, setMobile] = useState(false)
  const [ready, setReady] = useState(false)
  // The journey's scroll ranges differ with the desktop tour; rebuild them when that flips.
  const [wide, setWide] = useState(false)
  const layer = useRef<HTMLDivElement>(null)
  const labels = useRef<(HTMLDivElement | null)[]>([])
  const focus = useFocus()

  useEffect(() => {
    if (!shouldLoadScene()) return
    const n = pointCount()
    setMobile(window.innerWidth < 768)
    const mq = window.matchMedia("(min-width: 1024px)")
    const onMq = () => setWide(mq.matches)
    onMq()
    mq.addEventListener("change", onMq)
    const start = () => setCount(n)
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 1500 })
      return () => {
        window.cancelIdleCallback(id)
        mq.removeEventListener("change", onMq)
      }
    }
    const id = setTimeout(start, 600)
    return () => {
      clearTimeout(id)
      mq.removeEventListener("change", onMq)
    }
  }, [])

  useLayoutEffect(() => {
    if (count === null) return
    const ctx = gsap.context(() => {
      const hero = ScrollTrigger.create({
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        onUpdate: (s) => {
          scene.heroOut = s.progress
        },
      })
      scene.heroOut = hero.progress

      // The journey: hero → start of the cluster tour (desktop) or → the descent (phones).
      const tourEl = document.getElementById("clusters-tour")
      const descentEl = document.getElementById("descent")
      const approach = ScrollTrigger.create({
        trigger: "#hero",
        start: "top top",
        endTrigger: tourEl ?? descentEl ?? "#work",
        end: tourEl ? "top top" : "top bottom",
        onUpdate: (s) => {
          scene.approach = s.progress
        },
      })
      scene.approach = approach.progress
      // After the tour: down to the water while the dots pour into the orb.
      const descent = descentEl
        ? ScrollTrigger.create({
            trigger: descentEl,
            start: "top bottom",
            end: "bottom bottom",
            onUpdate: (s) => {
              scene.descent = s.progress
            },
          })
        : null
      scene.descent = descent?.progress ?? 0
      // After the results: dive into the orb's reflection (#dive); Selected work then
      // arrives over the fluid, which stays as the background.
      const diveEl = document.getElementById("dive")
      const dive = diveEl
        ? ScrollTrigger.create({
            trigger: diveEl,
            start: "top bottom",
            end: "bottom bottom",
            onUpdate: (s) => {
              scene.dive = s.progress
            },
          })
        : null
      scene.dive = dive?.progress ?? 0
    })
    ScrollTrigger.sort()
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [count, wide])

  if (count === null) return null

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-[1400ms] ease-expo-out ${ready ? "opacity-100" : "opacity-0"}`}
    >
      {/* Inner layer: PointCloud writes the scroll fade here; the outer one fades in once the rocks are loaded. */}
      <div ref={layer} className="absolute inset-0">
      <LatentCanvas
        count={count}
        active
        mobile={mobile}
        labels={labels}
        layer={layer}
        onReady={() => {
          setReady(true)
          announceSceneReady()
        }}
      />
      {clusters.map((c, i) => {
        const asked = focus.cluster === c.id && focus.caption
        return (
          <div
            key={c.id}
            ref={(el) => {
              labels.current[i] = el
            }}
            className="label-mono absolute left-0 top-0 whitespace-nowrap text-center text-ink-2 transition-opacity duration-300 will-change-transform"
          >
            <span className="rounded-sm bg-paper/85 px-1.5 py-0.5">
              {String(i + 1).padStart(2, "0")}
              <span className={asked ? "" : "hidden sm:inline"}> · {c.label}</span>
            </span>
            {asked && <span className="mt-0.5 block rounded-sm bg-paper/85 px-1.5 py-0.5">→ {focus.caption}</span>}
          </div>
        )
      })}
      </div>
    </div>
  )
}
