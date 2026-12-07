"use client"

import { prefersReducedMotion } from "./motion"

export function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas")
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"))
  } catch {
    return false
  }
}

/** Whether to load the 3D layer at all on this device. */
export function shouldLoadScene(): boolean {
  return !prefersReducedMotion() && webglAvailable()
}

/** Point budget per device class. */
export function pointCount(): number {
  const cores = navigator.hardwareConcurrency ?? 8
  if (window.innerWidth < 768) return 10_000
  if (cores <= 4) return 20_000
  return 40_000
}
