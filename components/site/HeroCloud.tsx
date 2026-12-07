"use client"

import { useEffect, useState, type CSSProperties } from "react"
import { clusters } from "@/lib/clusters"
import { useFocus } from "@/lib/focus-store"
import { onSceneReady } from "@/lib/scene"
import { CAMERA_FOV, CAMERA_Z } from "@/components/gl/camera"

/** Half the visible height (world units) at depth z for the camera at rest. */
const halfHeight = (z: number) => Math.tan(((CAMERA_FOV / 2) * Math.PI) / 180) * (CAMERA_Z - z)

/**
 * Project a world point the way the WebGL camera does at rest, expressed in
 * container-query units so the poster and labels line up before any JS runs.
 */
function staticProject(x: number, y: number, z: number) {
  const k = 50 / halfHeight(z) // cqh per world unit
  return { left: `calc(50cqw + ${(x * k).toFixed(2)}cqh)`, top: `calc(50cqh - ${(y * k).toFixed(2)}cqh)`, k }
}

/**
 * The hero's cloud box. Two jobs:
 * 1. #hero-anchor: the fixed WebGL layer (SceneLayer) frames the point cloud inside this box.
 * 2. The CSS poster: what no-WebGL and reduced-motion visitors keep, and what
 *    everyone sees until WebGL is ready. It fades out once the scene announces itself.
 */
export default function HeroCloud({ className = "" }: { className?: string }) {
  const [ready, setReady] = useState(false)
  const focus = useFocus()

  useEffect(() => onSceneReady(() => setReady(true)), [])

  return (
    <div
      id="hero-anchor"
      aria-hidden="true"
      className={`relative h-[360px] min-w-0 [container-type:size] sm:h-[460px] lg:h-[560px] ${className}`}
    >
      <div className={`absolute inset-0 transition-opacity duration-1000 ease-expo-out ${ready ? "opacity-0" : "opacity-100"}`}>
        {clusters.map((c) => {
          const p = staticProject(c.center[0], c.center[1], c.center[2])
          const d = (c.spread * 3.6 * p.k).toFixed(2)
          const style = {
            left: p.left,
            top: p.top,
            width: `${d}cqh`,
            height: `${d}cqh`,
            "--dot": focus.cluster === c.id ? "var(--color-accent)" : "var(--color-ink)",
          } as CSSProperties
          return <div key={c.id} className="dot-cluster absolute -translate-x-1/2 -translate-y-1/2" style={style} />
        })}

        {clusters.map((c, i) => {
          const p = staticProject(c.center[0], c.center[1] + c.spread * 1.35, c.center[2])
          const focused = focus.cluster === c.id
          return (
            <div
              key={c.id}
              className={`label-mono pointer-events-none absolute -translate-x-1/2 -translate-y-full whitespace-nowrap text-center transition-colors duration-300 ${
                focused ? "text-accent" : "text-ink-2"
              }`}
              style={{ left: p.left, top: p.top }}
            >
              <span className="rounded-sm bg-paper/85 px-1.5 py-0.5">
                {String(i + 1).padStart(2, "0")}
                <span className={focused ? "" : "hidden sm:inline"}> · {c.label}</span>
              </span>
              {focused && focus.caption && <span className="mt-0.5 block rounded-sm bg-paper/85 px-1.5 py-0.5">→ {focus.caption}</span>}
            </div>
          )
        })}
      </div>

      <p className="label-mono absolute bottom-0 left-0 hidden text-[10px] text-muted sm:block">6 clusters · 5 projects · 5 roles</p>
    </div>
  )
}
