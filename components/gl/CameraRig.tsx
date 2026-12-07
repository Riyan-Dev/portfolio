"use client"

import { useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { clusters } from "@/lib/clusters"
import { scene } from "@/lib/scene"
import { CLOUD_CENTER, clusterWorld, lerp, smoothstep, world } from "./world"

type Station = { pos: THREE.Vector3; look: THREE.Vector3; shift: THREE.Vector2; dots: number }

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const c = CLOUD_CENTER

/**
 * The journey as stations the camera passes through, in scroll order.
 * Desktop: hero → backdrop (About) → six tour stops → mid-descent → the orb → dive.
 * Phone:   hero → backdrop → card grid → mid-descent → the orb → dive.
 * The dive heads for the orb's mirror image under the water (0, -1.25, 0) and sinks
 * to just above the surface, so the reflection fills the screen as the fluid takes over.
 * `shift` is a lens shift in NDC: it slides the picture sideways (or down) without
 * changing perspective, so the cave gap lines up with the hero box or the tour stage.
 */
/** Tilt down to the orb's reflection, then sink toward the surface. */
const MIRROR = v(0, -1.25, 0)
const DIVE: Station[] = [
  { pos: v(0, 1.35, 5.3), look: MIRROR, shift: new THREE.Vector2(0, -0.1), dots: 1 },
  { pos: v(0, 0.42, 2.5), look: MIRROR, shift: new THREE.Vector2(0, 0), dots: 1 },
]

function stations(desktop: boolean, heroShift: number, stageShift: number): Station[] {
  if (!desktop) {
    return [
      { pos: v(c.x, 8.2, 9.6), look: v(c.x, 6.0, c.z), shift: new THREE.Vector2(0, -0.36), dots: 1 },
      { pos: v(c.x, 7.3, 9.2), look: v(c.x, 5.6, c.z), shift: new THREE.Vector2(0, -0.1), dots: 0.35 },
      { pos: v(c.x, 6.2, 8.8), look: v(c.x, 4.8, -0.4), shift: new THREE.Vector2(0, 0), dots: 0.35 },
      { pos: v(-0.3, 3.6, 7.4), look: v(0, 2.1, 0), shift: new THREE.Vector2(0, 0), dots: 1 },
      // The orb sits low on the screen so the results row fits above it.
      { pos: v(0, 1.7, 7.4), look: v(0, 1.15, 0), shift: new THREE.Vector2(0, -0.5), dots: 1 },
      ...DIVE,
    ]
  }
  const tmp = new THREE.Vector3()
  const stops = clusters.map((k) => {
    const w = clusterWorld(k, tmp).clone()
    return { pos: w.clone().add(v(0, 0.35, 3.4)), look: w, shift: new THREE.Vector2(stageShift, 0), dots: 1 }
  })
  return [
    { pos: v(c.x, 8.1, 8.6), look: v(c.x, 6.1, c.z), shift: new THREE.Vector2(heroShift, 0), dots: 1 },
    { pos: v(c.x, 7.3, 8.2), look: v(c.x, 5.7, c.z), shift: new THREE.Vector2(heroShift, 0), dots: 0.3 },
    ...stops,
    { pos: v(-0.4, 3.6, 6.8), look: v(0, 2.1, 0), shift: new THREE.Vector2(stageShift * 0.3, 0), dots: 1 },
    // The orb sits low on the screen so the results row fits above it.
    { pos: v(0, 1.6, 6.8), look: v(0, 1.15, 0), shift: new THREE.Vector2(0, -0.48), dots: 1 },
    ...DIVE,
  ]
}

function centreShift(id: string, fallback: number) {
  const el = document.getElementById(id)
  if (!el) return fallback
  const r = el.getBoundingClientRect()
  if (r.width === 0) return fallback
  return ((r.left + r.width / 2) / window.innerWidth) * 2 - 1
}

/**
 * Drives the camera along one continuous Catmull-Rom path through the stations,
 * from a single damped scroll value, so the whole descent glides (Lenis smooths
 * the scroll, the damping adds a little weight). Runs before everything else
 * each frame and publishes the derived state in `world`.
 */
export default function CameraRig() {
  const { camera, size } = useThree()
  const cam = camera as THREE.PerspectiveCamera
  const pointer = useRef({ x: 0, y: 0, ex: 0, ey: 0 })
  const first = useRef(true)
  const [shift, setShift] = useState({ hero: 0.4, stage: 0.32 })
  const measuredAt = useRef(-10)
  const look = useMemo(() => new THREE.Vector3(), [])
  const pos = useMemo(() => new THREE.Vector3(), [])
  const params = useMemo(() => new THREE.Vector3(), [])
  const askTarget = useMemo(() => new THREE.Vector3(), [])

  const desktop = size.width >= 1024
  const curves = useMemo(() => {
    const st = stations(desktop, shift.hero, shift.stage)
    // Portrait screens: back off so the cave gap still fits across (as the finale did).
    const aspect = size.width / size.height
    const back = aspect < 1 ? (1 / aspect - 1) * 2.2 : 0
    st.forEach((s) => {
      s.pos.z += back
      s.pos.y += back * 0.12
    })
    return {
      count: st.length,
      pos: new THREE.CatmullRomCurve3(st.map((s) => s.pos), false, "centripetal"),
      look: new THREE.CatmullRomCurve3(st.map((s) => s.look), false, "centripetal"),
      // shift x, shift y, dot opacity: interpolated the same way so nothing jumps.
      params: new THREE.CatmullRomCurve3(st.map((s) => v(s.shift.x, s.shift.y, s.dots)), false, "catmullrom", 0.5),
    }
  }, [desktop, size.width, size.height, shift])

  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener("pointermove", on, { passive: true })
    return () => window.removeEventListener("pointermove", on)
  }, [])

  useFrame((state, delta) => {
    // Measure where the hero box and tour stage sit (horizontal centres don't change with scroll).
    if (desktop && state.clock.elapsedTime - measuredAt.current > 1) {
      measuredAt.current = state.clock.elapsedTime
      const hero = centreShift("hero-anchor", 0.4)
      const stage = centreShift("clusters-stage", 0.32)
      if (Math.abs(hero - shift.hero) > 0.01 || Math.abs(stage - shift.stage) > 0.01) setShift({ hero, stage })
    }

    // --- One number for the whole journey, damped --------------------------
    const tourStops = scene.tourEnabled && desktop ? scene.tourPos : 0
    const target = scene.approach * 2 + tourStops + scene.descent * 2 + scene.dive * 2
    const last = curves.count - 1
    const goal = Math.min(Math.max(target, 0), last)
    if (first.current) {
      world.s = goal
      first.current = false
    } else {
      world.s += (goal - world.s) * (1 - Math.exp(-delta * 4.5))
    }
    const s = world.s
    const t = s / last

    // --- Derived state ------------------------------------------------------
    world.desktop = desktop
    // Phones: the hero is one screen of a much longer approach, so read it directly.
    world.hero = desktop ? 1 - smoothstep(0, 0.8, s) : 1 - smoothstep(0, 1, scene.heroOut)
    if (desktop) {
      world.tour = smoothstep(1.55, 2, s) * (1 - smoothstep(7, 7.45, s))
      world.bottom = Math.min(Math.max((s - 7) / 2, 0), 1)
      world.dive = Math.min(Math.max((s - 9) / 2, 0), 1)
      world.backdrop = smoothstep(0.3, 1, s) * (1 - smoothstep(1.55, 2, s))
      const p = Math.min(Math.max(s - 2, 0), 5)
      world.stop = Math.round(p)
      world.stopStrength = world.tour * Math.min(Math.max(1 - 2.4 * Math.abs(p - world.stop), 0), 1)
    } else {
      world.tour = 0
      world.stopStrength = 0
      world.bottom = Math.min(Math.max((s - 2) / 2, 0), 1)
      world.dive = Math.min(Math.max((s - 4) / 2, 0), 1)
      world.backdrop = smoothstep(0.3, 1, s) * (1 - smoothstep(0, 0.3, world.bottom))
    }

    // The cave fades to dark water over the last part of the dive (the swirl inside the
    // orb's reflection has started earlier; see CaveWorld).
    world.fluid = smoothstep(0.7, 1, world.dive)

    curves.pos.getPoint(t, pos)
    curves.look.getPoint(t, look)
    curves.params.getPoint(t, params)
    world.dots = Math.min(Math.max(params.z, 0), 1)

    // Phones: in the hero, the clusters ride with the cloud box under the Ask box
    // (lens shift follows the box), then hand over to the fixed descent.
    if (!desktop) {
      const box = document.getElementById("hero-anchor")?.getBoundingClientRect()
      if (box) {
        const follow = Math.min(Math.max(-(((box.top + box.height / 2) / size.height) * 2 - 1), -0.95), 0.95)
        params.y = lerp(params.y, follow, world.hero)
      }
    }

    // Ask box focus in the hero: lean the view toward the matching cluster.
    const a = world.ask
    if (a.index >= 0 && a.mix > 0) {
      clusterWorld(clusters[a.index], askTarget)
      look.lerp(askTarget, 0.22 * a.mix * world.hero)
    }

    // Pointer sway, as in the finale (eased, small).
    const pr = pointer.current
    const k = Math.min(1, delta * 2)
    pr.ex += (pr.x - pr.ex) * k
    pr.ey += (pr.y - pr.ey) * k
    const calm = lerp(1, 0.5, world.tour)
    cam.position.set(pos.x + pr.ex * 0.25 * calm, pos.y - pr.ey * 0.12 * calm, pos.z)
    cam.lookAt(look)

    // Lens shift: x_ndc += shift.x, y_ndc += shift.y.
    if (cam.fov !== undefined) {
      cam.updateProjectionMatrix()
      cam.projectionMatrix.elements[8] = -params.x
      cam.projectionMatrix.elements[9] = -params.y
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    }
  }, -1)

  return null
}
