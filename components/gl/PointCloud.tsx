"use client"

import { useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef, type RefObject } from "react"
import * as THREE from "three"
import { gsap } from "@/lib/gsap"
import { clusterById, clusters } from "@/lib/clusters"
import { focusStore } from "@/lib/focus-store"
import { activeShapeSet, assignShape, shapeSets } from "@/lib/shapes"
import { pointFragment, pointVertex } from "./shaders"
import { createSolidShapes } from "./SolidShapes"
import { BOTTOM, CLOUD_CENTER, CLOUD_SCALE, FOV, ORB_CENTER, ORB_RADIUS, lerp, localCenter, smoothstep, world } from "./world"

// Same colours as the finale's dots: cool blue-violet at rest, pink-lilac when focused,
// warming as they pour into the orb. Linear values (the canvas converts to sRGB).
const INK = new THREE.Color("#7c88ff")
const ACCENT = new THREE.Color("#ffb3f0")
const WARM = new THREE.Color("#ffd1f4")
const LABEL_INK = "#c9ced8"
const LABEL_ACTIVE = "#c9b8ff"
const TAN_HALF = Math.tan(((FOV / 2) * Math.PI) / 180)

/** Deterministic PRNG so the cloud has the same shape on every visit. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(rand: () => number) {
  let u = 0
  let v = 0
  while (u === 0) u = rand()
  while (v === 0) v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function buildGeometry(count: number) {
  const rand = mulberry32(7)
  const position = new Float32Array(count * 3)
  const cluster = new Float32Array(count)
  const seed = new Float32Array(count)
  const totalWeight = clusters.reduce((s, c) => s + c.weight, 0)
  const backgroundShare = 0.07

  for (let i = 0; i < count; i++) {
    seed[i] = rand()
    if (rand() < backgroundShare) {
      position[i * 3] = (rand() * 2 - 1) * 3.6
      position[i * 3 + 1] = (rand() * 2 - 1) * 2.8
      position[i * 3 + 2] = (rand() * 2 - 1) * 1.6
      cluster[i] = -1
      continue
    }
    let r = rand() * totalWeight
    let c = clusters[0]
    for (const k of clusters) {
      r -= k.weight
      if (r <= 0) {
        c = k
        break
      }
    }
    const [cx, cy, cz] = localCenter(c)
    position[i * 3] = cx + gaussian(rand) * c.spread
    position[i * 3 + 1] = cy + gaussian(rand) * c.spread
    position[i * 3 + 2] = cz + gaussian(rand) * c.spread * 0.8
    cluster[i] = c.index
  }

  // Shape targets: each cluster's points get a spot on its figure (or stay free).
  const shape = new Float32Array(count * 3)
  const normal = new Float32Array(count * 3)
  const role = new Float32Array(count)
  const set = shapeSets[activeShapeSet()]
  for (const c of clusters) {
    const members: number[] = []
    for (let i = 0; i < count; i++) if (cluster[i] === c.index) members.push(i)
    const { offsets, normals, roles } = assignShape(set[c.id], members.length, rand)
    // Solids sit inside ±0.75, wireframes inside ±1: scale so both read at the same size.
    const scale = c.spread * (set[c.id].kind === "surface" ? 1.9 : 1.55)
    members.forEach((i, j) => {
      for (let k = 0; k < 3; k++) {
        shape[i * 3 + k] = offsets[j * 3 + k] * scale
        normal[i * 3 + k] = normals[j * 3 + k]
      }
      role[i] = roles[j]
    })
  }

  // Where each dot lands on the orb at the bottom of the descent (cloud-local units).
  const end = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const u = rand() * 2 - 1
    const phi = rand() * Math.PI * 2
    const r = ORB_RADIUS * (1.005 + rand() * 0.02)
    const q = Math.sqrt(1 - u * u)
    end[i * 3] = (ORB_CENTER.x + r * q * Math.cos(phi) - CLOUD_CENTER.x) / CLOUD_SCALE
    end[i * 3 + 1] = (ORB_CENTER.y + r * u - CLOUD_CENTER.y) / CLOUD_SCALE
    end[i * 3 + 2] = (ORB_CENTER.z + r * q * Math.sin(phi) - CLOUD_CENTER.z) / CLOUD_SCALE
  }

  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.BufferAttribute(position, 3))
  g.setAttribute("aCluster", new THREE.BufferAttribute(cluster, 1))
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1))
  g.setAttribute("aShape", new THREE.BufferAttribute(shape, 3))
  g.setAttribute("aRole", new THREE.BufferAttribute(role, 1))
  g.setAttribute("aNormal", new THREE.BufferAttribute(normal, 3))
  g.setAttribute("aEnd", new THREE.BufferAttribute(end, 3))
  g.computeBoundingSphere()
  return g
}

type Props = {
  count: number
  /** DOM labels, one per cluster, positioned every frame. */
  labels: RefObject<(HTMLElement | null)[]>
  /** The fixed layer holding canvas and labels; its opacity is driven here. */
  layer: RefObject<HTMLElement | null>
}

/**
 * The six clusters, floating in the gap between the cliffs (world space).
 * CameraRig flies past them; this component handles what the dots do:
 *  hero     hover a cluster → its dots assemble and the solid figure fades in
 *  backdrop dims behind Proof / About (world.dots)
 *  tour     each stop forms its figure; the others dim; dots fade under the text column
 *  descent  everything spirals down onto the orb (world.bottom)
 */
export default function PointCloud({ count, labels, layer }: Props) {
  const group = useRef<THREE.Group>(null)
  const pointer = useRef({ cx: -1e4, cy: -1e4, touch: false, at: 0, live: false })
  const hover = useRef(-1)
  const morph = useRef(new Float32Array(clusters.length))
  const ask = useRef({ index: -1, mix: 0 })
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const { camera, size } = useThree()

  const geometry = useMemo(() => buildGeometry(count), [count])
  // Solid iridescent figures (only for the "solid" set; the wireframe set stays dots only).
  const solidSet = useMemo(() => activeShapeSet() === "solid", [])
  const solids = useMemo(() => (solidSet ? createSolidShapes() : null), [solidSet])
  useEffect(() => () => solids?.dispose(), [solids])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: pointVertex,
        fragmentShader: pointFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uFocus: { value: -1 },
          uFocusMix: { value: 0 },
          uPixelRatio: { value: 1 },
          uSize: { value: count > 20_000 ? 2.0 : 2.3 },
          uDim: { value: 0.4 },
          uMorphA: { value: new THREE.Vector3() },
          uMorphB: { value: new THREE.Vector3() },
          uCenters: { value: clusters.map((c) => new THREE.Vector3(...localCenter(c))) },
          uSpin: { value: 0 },
          uSolid: { value: 0 },
          uCondense: { value: 0 },
          uRange: { value: new THREE.Vector2(BOTTOM.condense[0], BOTTOM.condense[1]) },
          uInk: { value: INK },
          uAccent: { value: ACCENT },
          uWarm: { value: WARM },
          uOpacity: { value: 1 },
          uFade: { value: 1 },
          uMaskLeft: { value: 0 },
          uResolution: { value: new THREE.Vector2(1, 1) },
        },
      }),
    [count],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useEffect(() => {
    const p = pointer.current
    const onMove = (e: PointerEvent) => {
      p.cx = e.clientX
      p.cy = e.clientY
      p.touch = e.pointerType === "touch"
      p.at = performance.now()
      p.live = true
    }
    // Touch pointers "leave" right after every tap; for touch a 5 s window applies instead.
    const onLeave = (e: Event) => {
      if (e instanceof PointerEvent && e.pointerType === "touch") return
      p.live = false
    }
    const root = document.documentElement
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onMove, { passive: true })
    root.addEventListener("pointerleave", onLeave)
    window.addEventListener("blur", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onMove)
      root.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("blur", onLeave)
    }
  }, [])

  // Ask-box focus: fade the old cluster out, then the new one in.
  useEffect(() => {
    const a = ask.current
    const apply = () => {
      const id = focusStore.get().cluster
      const next = id ? clusterById[id].index : -1
      if (next === a.index) return
      gsap.killTweensOf(a)
      const tl = gsap.timeline()
      if (a.index !== -1 && a.mix > 0.01) tl.to(a, { mix: 0, duration: 0.25, ease: "power2.in" })
      tl.add(() => {
        a.index = next
      })
      if (next !== -1) tl.to(a, { mix: 1, duration: 0.9, ease: "expo.out" })
    }
    apply()
    return focusStore.subscribe(apply)
  }, [])

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const u = material.uniforms
    u.uTime.value += delta
    u.uPixelRatio.value = state.gl.getPixelRatio()
    state.gl.getDrawingBufferSize(u.uResolution.value as THREE.Vector2)
    u.uSolid.value = solids ? 1 : 0
    const vw = size.width
    const vh = size.height

    // --- Journey state (from CameraRig) -------------------------------------
    const tour = world.tour
    const bottom = world.bottom
    u.uOpacity.value = world.dots
    u.uMaskLeft.value = world.desktop ? tour : 0
    u.uCondense.value = bottom
    u.uFade.value = 1 - 0.85 * smoothstep(BOTTOM.dotsOut[0], BOTTOM.dotsOut[1], bottom)
    const a = ask.current
    world.ask.index = a.index
    world.ask.mix = a.mix

    // --- Shapes: hover a cluster (hero), or arrive at a tour stop ----------
    const m = morph.current
    let formTarget = tour > 0.5 ? (world.stopStrength > 0.6 ? world.stop : -1) : hover.current
    if (bottom > 0.02) formTarget = -1 // the descent takes the dots
    let formed = -1
    for (let i = 0; i < m.length; i++) {
      const target = i === formTarget ? 1 : 0
      const rate = target > m[i] ? 2.4 : 4.5 // assemble gently, release quickly
      m[i] += (target - m[i]) * (1 - Math.exp(-delta * rate))
      if (m[i] < 0.001) m[i] = 0
      if (m[i] > 0.02 && (formed < 0 || m[i] > m[formed])) formed = i
    }
    ;(u.uMorphA.value as THREE.Vector3).set(m[0], m[1], m[2])
    ;(u.uMorphB.value as THREE.Vector3).set(m[3], m[4], m[5])
    u.uSpin.value = u.uTime.value * 0.22

    // --- Colour focus: tour, then a forming shape, then the Ask box ---------
    let focusIndex = a.index
    let focusMix = a.mix * world.hero
    if (tour > 0.01) {
      focusIndex = world.stop
      focusMix = world.stopStrength
    } else if (formed >= 0) {
      focusIndex = formed
      focusMix = Math.min(1, m[formed] * 1.4)
    }
    focusMix *= 1 - smoothstep(0, 0.1, bottom)
    u.uFocus.value = focusIndex
    u.uFocusMix.value = focusMix
    u.uDim.value = lerp(0.4, 0.14, tour)
    solids?.update({ morph: m, focusIndex, focusMix, spin: u.uSpin.value, time: u.uTime.value, enabled: true })

    // --- Screen positions of the clusters (hover and labels) ---------------
    g.updateMatrixWorld()
    const focalPx = vh / 2 / TAN_HALF
    const p = pointer.current
    const live = p.live && (!p.touch || performance.now() - p.at < 5000)
    const canHover = live && world.hero > 0.6 && tour < 0.05 && bottom === 0
    let best = -1
    let bestD = Infinity
    const list = labels.current
    for (const c of clusters) {
      const [cx, cy, cz] = localCenter(c)
      tmp.set(cx, cy, cz).applyMatrix4(g.matrixWorld)
      const dist = tmp.distanceTo(camera.position)
      tmp.project(camera)
      const x = ((tmp.x + 1) / 2) * vw
      const y = ((1 - tmp.y) / 2) * vh
      const r = (c.spread * 1.9 * CLOUD_SCALE * focalPx) / dist
      if (canHover) {
        // A little hysteresis keeps the current shape from flickering at the edge.
        const reach = c.index === hover.current ? r * 1.25 : r
        const d = Math.hypot(p.cx - x, p.cy - y)
        if (d < reach && d < bestD) {
          best = c.index
          bestD = d
        }
      }

      // Labels sit above each cluster and lift clear while its figure stands.
      const el = list?.[c.index]
      if (!el) continue
      tmp.set(cx, cy + c.spread * 1.35, cz).applyMatrix4(g.matrixWorld).project(camera)
      const lx = (tmp.x + 1) / 2
      el.style.left = `${lx * vw}px`
      el.style.top = `${((1 - tmp.y) / 2) * vh}px`
      const active = c.index === focusIndex && focusMix > 0.5
      const lift = m[c.index] * c.spread * 0.9 * CLOUD_SCALE * (focalPx / dist)
      el.style.transform = `translate(-50%, calc(-100% - ${lift.toFixed(1)}px))`
      el.style.color = active ? LABEL_ACTIVE : LABEL_INK
      const mask = world.desktop ? lerp(1, smoothstep(0.38, 0.52, lx), tour) : 1
      const seen = Math.max(world.hero, tour * (active ? 1 : 0.35))
      el.style.opacity = String(seen * mask * (1 - bottom) * (tmp.z < 1 ? 1 : 0))
    }
    hover.current = canHover ? best : -1
  })

  return (
    <group ref={group} position={CLOUD_CENTER} scale={CLOUD_SCALE}>
      {solids && <primitive object={solids.object} />}
      <points geometry={geometry} material={material} frustumCulled={false} renderOrder={3} />
    </group>
  )
}
