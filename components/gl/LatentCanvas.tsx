"use client"

import { Canvas } from "@react-three/fiber"
import { Suspense, useEffect, type RefObject } from "react"
import * as THREE from "three"
import PointCloud from "./PointCloud"
import CameraRig from "./CameraRig"
import { Orb, Rocks, Stage, Water } from "./CaveWorld"
import { FOV } from "./world"

type Props = {
  count: number
  /** false stops the render loop (cave fully faded out). */
  active: boolean
  mobile: boolean
  labels: RefObject<(HTMLElement | null)[]>
  layer: RefObject<HTMLElement | null>
  onReady: () => void
}

/** Fires once Suspense has resolved (rocks loaded) and a frame has rendered. */
function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(onReady))
    return () => cancelAnimationFrame(id)
  }, [onReady])
  return null
}

/**
 * The home page's only canvas: the "Go deeper" cave. Loaded lazily by SceneLayer.
 * Camera, rocks, water, orb and post-processing as in the old finale; the clusters
 * float in the gap between the cliffs.
 */
export default function LatentCanvas({ count, active, mobile, labels, layer, onReady }: Props) {
  return (
    <Canvas
      dpr={mobile ? [1, 1.25] : [1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 8.1, 8.6], fov: FOV, near: 0.1, far: 60 }}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      events={undefined}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping
        gl.toneMappingExposure = 1.05
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Stage mobile={mobile} />
      <CameraRig />
      {/* Everything 3D; hidden once the fluid under Selected work covers the screen. */}
      <group name="cave-world">
        <PointCloud count={count} labels={labels} layer={layer} />
        <Water resolution={mobile ? 0.5 : 0.75} />
        <Orb />
        <Suspense fallback={null}>
          <Rocks />
          <Ready onReady={onReady} />
        </Suspense>
      </group>
    </Canvas>
  )
}
