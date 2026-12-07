"use client"

import type { MouseEvent, ReactNode } from "react"
import { prefersReducedMotion } from "@/lib/motion"
import { travelTo, V1_HREF } from "@/lib/time-machine"

/**
 * A real link to the archived v1 site. Plain left clicks play the rewind
 * first; new-tab clicks, keyboard modifiers and reduced motion go straight there.
 */
export default function TimeMachineLink({
  children,
  className,
  onFocus,
  onMouseEnter,
}: {
  children: ReactNode
  className?: string
  onFocus?: () => void
  onMouseEnter?: () => void
}) {
  const href = V1_HREF()
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (prefersReducedMotion()) return
    e.preventDefault()
    travelTo(href)
  }
  return (
    <a href={href} onClick={onClick} onFocus={onFocus} onMouseEnter={onMouseEnter} className={className}>
      {children}
    </a>
  )
}
