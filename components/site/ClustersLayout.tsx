"use client"

import { useEffect, useState, type ReactNode } from "react"
import { shouldLoadScene } from "@/lib/webgl"
import ClustersTour from "./ClustersTour"

type Item = { id: string; title: string; description: string }

/**
 * Server HTML always ships the card grid (crawlers, phones, reduced motion,
 * no WebGL). On desktop with WebGL and motion allowed, the pinned tour replaces it.
 */
export default function ClustersLayout({ items, grid }: { items: Item[]; grid: ReactNode }) {
  const [tour, setTour] = useState(false)

  useEffect(() => {
    if (!shouldLoadScene()) return
    const mq = window.matchMedia("(min-width: 1024px)")
    const update = () => setTour(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  return tour ? <ClustersTour items={items} /> : <>{grid}</>
}
