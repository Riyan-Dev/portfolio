import type { ClusterId } from "./content"

export type Cluster = {
  id: ClusterId
  index: number
  label: string
  /** Centre in world units. The camera sits at z = 9 looking at the origin. */
  center: [number, number, number]
  /** Spread (standard deviation) of the cluster's points. */
  spread: number
  /** Relative share of points. */
  weight: number
}

// Layout follows the hero mock: LLM top-left, leadership top-right,
// vision centre-right, full stack left, data bottom, ML tooling bottom-right.
export const clusters: Cluster[] = [
  { id: "llm", index: 0, label: "LLM platforms", center: [-1.9, 1.35, 0.2], spread: 0.52, weight: 1.3 },
  { id: "cv", index: 1, label: "Vision and streaming", center: [1.15, -0.05, 0.6], spread: 0.56, weight: 1.3 },
  { id: "fullstack", index: 2, label: "Full stack", center: [-2.35, -1.05, -0.3], spread: 0.43, weight: 0.9 },
  { id: "data", index: 3, label: "Data and infra", center: [-0.45, -1.9, 0.1], spread: 0.46, weight: 1.0 },
  { id: "mlops", index: 4, label: "ML tooling", center: [1.95, -1.85, -0.2], spread: 0.36, weight: 0.8 },
  { id: "leadership", index: 5, label: "Leadership", center: [1.55, 1.95, -0.4], spread: 0.33, weight: 0.7 },
]

export const clusterById = Object.fromEntries(clusters.map((c) => [c.id, c])) as Record<ClusterId, Cluster>
