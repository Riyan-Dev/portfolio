"use client"

import { withBase } from "./site"

const EVENT = "latent:time-machine"

export const V1_HREF = () => withBase("/v1/")

/** Ask the overlay to play the rewind and then navigate. */
export function travelTo(href: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: href }))
}

export function onTravel(cb: (href: string) => void) {
  const h = (e: Event) => cb((e as CustomEvent<string>).detail)
  window.addEventListener(EVENT, h)
  return () => window.removeEventListener(EVENT, h)
}
