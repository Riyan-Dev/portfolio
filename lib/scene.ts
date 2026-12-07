"use client"

import type Lenis from "lenis"

/**
 * Mutable scene state shared between scroll (ScrollTrigger callbacks) and the
 * WebGL frame loop. Plain object on purpose: written up to 120 times a second,
 * read every frame, never rendered by React.
 */
export const scene = {
  /** 0..1 as the hero scrolls out of view. */
  heroOut: 0,
  /** 0..1 as the cluster tour stage scrolls into place (desktop only). */
  tourIn: 0,
  /** 0..5 position along the six-stop tour, with a dwell at each stop. */
  tourPos: 0,
  /** 0..1 as Selected work scrolls in; the cloud fades out. */
  tourOut: 0,
  /** Desktop, motion allowed, WebGL loaded: the pinned tour layout is in use. */
  tourEnabled: false,
  /** 0..1 from the top of the page to the start of the cluster tour (phones: to the descent). */
  approach: 0,
  /** 0..1 across the descent spacer after Clusters: down to the water, dots pour into the orb. */
  descent: 0,
  /** 0..1 as Selected work arrives: the camera dives into the orb's reflection and the fluid takes over. */
  dive: 0,
}

/** Map raw tour progress (0..1) to a stop position with a dwell at each stop. */
export function tourPosition(progress: number, stops = 6): number {
  const p = Math.min(Math.max(progress, 0), 1) * (stops - 1)
  const i = Math.floor(p)
  const f = p - i
  const t = Math.min(Math.max((f - 0.3) / 0.4, 0), 1)
  return Math.min(i + t * t * (3 - 2 * t), stops - 1)
}

// --- Lenis instance, so components can scroll programmatically -------------
let lenis: Lenis | null = null
export const setLenis = (l: Lenis | null) => {
  lenis = l
}
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.1 })
  else window.scrollTo({ top: y, behavior: "smooth" })
}

// --- "WebGL is on screen" signal, so CSS posters can step aside -------------
const READY = "latent:ready"
export const announceSceneReady = () => window.dispatchEvent(new Event(READY))
export function onSceneReady(cb: () => void) {
  window.addEventListener(READY, cb)
  return () => window.removeEventListener(READY, cb)
}
