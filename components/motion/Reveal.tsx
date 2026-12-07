"use client"

import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react"
import { gsap } from "@/lib/gsap"
import { duration, ease, prefersReducedMotion, stagger as staggers } from "@/lib/motion"

type Props = {
  children: ReactNode
  as?: ElementType
  className?: string
  /** Animate each direct child in turn instead of the wrapper as one block. */
  stagger?: boolean
  y?: number
  id?: string
}

/**
 * Rise-and-fade on enter, once. Content is fully visible in the server HTML;
 * the hidden start state is only applied in the browser, before paint.
 */
export default function Reveal({ children, as: Tag = "div", className, stagger = false, y = 40, id }: Props) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const targets = stagger ? Array.from(el.children) : el
      gsap.from(targets, {
        y,
        autoAlpha: 0,
        duration: duration.reveal,
        ease: ease.expoOut,
        stagger: stagger ? staggers.cards : 0,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [stagger, y])

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  )
}
