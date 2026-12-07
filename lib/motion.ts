/**
 * Motion tokens. Mirrors the CSS --ease-* variables in app/globals.css.
 * GSAP eases are the closest named equivalents of the cubic-beziers in the plan.
 */
export const ease = {
  expoOut: "expo.out", // cubic-bezier(0.16, 1, 0.3, 1): reveals, cards entering
  snappy: "power4.inOut", // cubic-bezier(0.35, 0, 0, 1): camera and cloud moves
  ui: "power2.out", // cubic-bezier(0.4, 0, 0.1, 1): hovers, pills, menus
  quadOut: "quad.out", // small fades, counters
} as const

export const duration = { ui: 0.2, reveal: 0.8, move: 0.9 } as const
export const stagger = { lines: 0.06, words: 0.03, cards: 0.08 } as const

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}
