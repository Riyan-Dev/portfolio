import * as THREE from "three"
import type { Cluster } from "@/lib/clusters"

/**
 * The home page's 3D world: the "Go deeper" cave. Shared constants and the
 * per-frame state derived from scroll by CameraRig (read by everything else).
 * Scene coordinates are Y-up; water at y = 0; the orb rests at ORB_CENTER.
 */

export const FOV = 38
export const ORB_CENTER = new THREE.Vector3(0, 1.25, 0)
export const ORB_RADIUS = 0.85

/** The six clusters float high in the gap between the cliffs, like the finale's opening frame. */
export const CLOUD_CENTER = new THREE.Vector3(0.05, 6.0, -0.6)
/** Cluster layout units (lib/clusters.ts) → world units. */
export const CLOUD_SCALE = 0.6

/** The layout is squeezed sideways so all six clusters fit between the cliffs. */
const X_SQUEEZE = 0.72

/** A cluster's centre in cloud-local units (before CLOUD_SCALE / CLOUD_CENTER). */
export function localCenter(c: Cluster): [number, number, number] {
  return [c.center[0] * X_SQUEEZE, c.center[1], c.center[2]]
}

export function clusterWorld(c: Cluster, target = new THREE.Vector3()) {
  return target.set(...localCenter(c)).multiplyScalar(CLOUD_SCALE).add(CLOUD_CENTER)
}

/** Story timing inside the descent (world.bottom, 0..1). */
export const BOTTOM = {
  floorIn: [0.0, 0.3] as const, // water and stones fade up out of the dark
  condense: [0.08, 0.68] as const, // dots leave the clusters and spiral onto the orb
  orbIn: [0.55, 0.8] as const,
  dotsOut: [0.74, 0.9] as const,
}

export const world = {
  /** Damped station position along the journey (0 = hero … last = water). */
  s: 0,
  desktop: true,
  /** 1 at the top of the page, 0 once the hero has scrolled away. */
  hero: 1,
  /** 0..1 behind Proof / About (and the phone card grid): dots and cave dim. */
  backdrop: 0,
  /** 0..1 while the pinned cluster tour is on screen (desktop). */
  tour: 0,
  /** Tour stop the camera is at, and how settled it is there (0..1). */
  stop: 0,
  stopStrength: 0,
  /** 0..1 through the descent after the tour: the bottom appears only here. */
  bottom: 0,
  /** Dot opacity from the journey (dims behind text-heavy sections). */
  dots: 1,
  /** 0..1 through the dive into the orb's reflection (as Selected work arrives). */
  dive: 0,
  /** 0..1: how much of the screen the fluid background has taken over. */
  fluid: 0,
  /** Ask-box focus, written by PointCloud, nudges the camera in the hero. */
  ask: { index: -1, mix: 0 },
}

export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
