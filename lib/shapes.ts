import type { ClusterId } from "./content"
import { shapeGeometries, surfaceSampler } from "./shape-geometry"

/**
 * Figures the clusters assemble into on hover (and at each tour stop).
 *
 * Two sets, switchable for comparison:
 *  - "solid" (default): smooth primitives whose surface is stippled with dots,
 *    shaded by light in the shader. Reference: glossy 3D primitives.
 *  - "wire": isometric line-art; vertices become "atoms", edges dotted "bonds".
 *    Reference: isometric wireframe cube glyphs.
 * Preview either with ?shapes=solid or ?shapes=wire; the default is SHAPE_SET.
 *
 * Coordinates are local, roughly within -1..1 and axis-aligned. The shader adds
 * the isometric tilt (45° about Y, 35.26° about X) and a slow spin.
 */
export type V3 = [number, number, number]
type Rand = () => number

export type WireShape = { kind: "wire"; name: string; vertices: V3[]; edges: [number, number][] }
export type SurfaceShape = {
  kind: "surface"
  name: string
  /** A point on the surface (area-uniform) and its outward normal. */
  sample: (rand: Rand) => { p: V3; n: V3 }
  /** Corners that get an "atom" (bigger dot). Optional. */
  vertices?: V3[]
}
export type Shape = WireShape | SurfaceShape
export type ShapeSet = "solid" | "wire"

export const SHAPE_SET: ShapeSet = "solid"

const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]

// ---------------------------------------------------------------------------
// Solid set
// ---------------------------------------------------------------------------

/**
 * 01–05: sampled from the same geometry SolidShapes renders (lib/shape-geometry.ts), so the
 * dots sit exactly on the solid: chat bubble, camera, stack, database, neural network.
 */
function fromGeometry(id: ClusterId, name: string): SurfaceShape {
  const geometries = shapeGeometries(id)
  const sample = surfaceSampler(geometries)
  for (const g of geometries) g.dispose()
  return { kind: "surface", name, sample }
}

/** 06 Leadership: a faceted icosahedron, many faces held in one shape (was the vision figure). */
function icosahedron(): SurfaceShape {
  const t = (1 + Math.sqrt(5)) / 2
  const v: V3[] = (
    [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ] as V3[]
  ).map((p) => norm(p))
  const faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ]
  const normals = faces.map(([a, b, c]) => {
    let n = norm(cross(sub(v[b], v[a]), sub(v[c], v[a])))
    const centroid: V3 = [(v[a][0] + v[b][0] + v[c][0]) / 3, (v[a][1] + v[b][1] + v[c][1]) / 3, (v[a][2] + v[b][2] + v[c][2]) / 3]
    if (n[0] * centroid[0] + n[1] * centroid[1] + n[2] * centroid[2] < 0) n = [-n[0], -n[1], -n[2]]
    return n
  })
  return {
    kind: "surface",
    name: "Icosahedron",
    vertices: v,
    sample(rand) {
      const f = Math.floor(rand() * faces.length) % faces.length
      const [a, b, c] = faces[f]
      // Uniform point in a triangle.
      const r1 = Math.sqrt(rand())
      const r2 = rand()
      const w0 = 1 - r1
      const w1 = r1 * (1 - r2)
      const w2 = r1 * r2
      return {
        p: [w0 * v[a][0] + w1 * v[b][0] + w2 * v[c][0], w0 * v[a][1] + w1 * v[b][1] + w2 * v[c][1], w0 * v[a][2] + w1 * v[b][2] + w2 * v[c][2]],
        n: normals[f], // flat per face, so the facets show in the shading
      }
    },
  }
}

// ---------------------------------------------------------------------------
// Wireframe set
// ---------------------------------------------------------------------------

const BOX_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
]

function wire(name: string): WireShape {
  return { kind: "wire", name, vertices: [], edges: [] }
}

/** Append an axis-aligned box; returns the index of its first corner. */
function box(s: WireShape, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  const base = s.vertices.length
  s.vertices.push(
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  )
  for (const [a, b] of BOX_EDGES) s.edges.push([base + a, base + b])
  return base
}

const cube = (s: WireShape, h: number) => box(s, -h, h, -h, h, -h, h)

/** 01: nested cubes joined corner to corner, a gateway wrapping models. */
function nested(): WireShape {
  const s = wire("Nested cubes")
  const outer = cube(s, 1)
  const inner = cube(s, 0.42)
  for (let i = 0; i < 8; i++) s.edges.push([outer + i, inner + i])
  return s
}

/** 02: a deck of frames, like a video stream seen side-on. */
function frames(): WireShape {
  const s = wire("Frames")
  const zs = [-0.95, -0.48, 0, 0.48, 0.95]
  const firsts: number[] = []
  for (const z of zs) {
    const b = s.vertices.length
    firsts.push(b)
    s.vertices.push([-0.8, -0.8, z], [0.8, -0.8, z], [0.8, 0.8, z], [-0.8, 0.8, z])
    s.edges.push([b, b + 1], [b + 1, b + 2], [b + 2, b + 3], [b + 3, b])
  }
  for (let i = 0; i < 4; i++) s.edges.push([firsts[0] + i, firsts[firsts.length - 1] + i])
  return s
}

/** 03: three stacked slabs, interface over services over data. */
function layers(): WireShape {
  const s = wire("Layers")
  box(s, -1, 1, -1, -0.45, -1, 1)
  box(s, -1, 1, -0.22, 0.22, -1, 1)
  box(s, -1, 1, 0.45, 1, -1, 1)
  return s
}

/** 04: a 3×3×3 lattice, a grid of stores and services. */
function lattice(): WireShape {
  const s = wire("Lattice")
  const g = [-1, 0, 1]
  const id = (x: number, y: number, z: number) => x * 9 + y * 3 + z
  for (const x of g) for (const y of g) for (const z of g) s.vertices.push([x, y, z])
  for (let x = 0; x < 3; x++)
    for (let y = 0; y < 3; y++)
      for (let z = 0; z < 3; z++) {
        if (x < 2) s.edges.push([id(x, y, z), id(x + 1, y, z)])
        if (y < 2) s.edges.push([id(x, y, z), id(x, y + 1, z)])
        if (z < 2) s.edges.push([id(x, y, z), id(x, y, z + 1)])
      }
  return s
}

/** 05: a cube with a tetrahedron inside, a model inside its harness. */
function harness(): WireShape {
  const s = wire("Harness")
  const b = cube(s, 1)
  const t = [b + 0, b + 2, b + 5, b + 7]
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) s.edges.push([t[i], t[j]])
  return s
}

/** 06: a hub at the centre bonded to every corner. */
function hub(): WireShape {
  const s = wire("Hub")
  const b = cube(s, 1)
  const c = s.vertices.length
  s.vertices.push([0, 0, 0])
  for (let i = 0; i < 8; i++) s.edges.push([c, b + i])
  return s
}

export const shapeSets: Record<ShapeSet, Record<ClusterId, Shape>> = {
  solid: {
    llm: fromGeometry("llm", "Chat bubble"),
    cv: fromGeometry("cv", "Camera"),
    fullstack: fromGeometry("fullstack", "Stack"),
    data: fromGeometry("data", "Database"),
    mlops: fromGeometry("mlops", "Neural network"),
    leadership: icosahedron(),
  },
  wire: { llm: nested(), cv: frames(), fullstack: layers(), data: lattice(), mlops: harness(), leadership: hub() },
}

/** The set in use: ?shapes=solid|wire overrides SHAPE_SET (handy for comparing). */
export function activeShapeSet(): ShapeSet {
  if (typeof window === "undefined") return SHAPE_SET
  const q = new URLSearchParams(window.location.search).get("shapes")
  return q === "wire" || q === "solid" ? q : SHAPE_SET
}

/**
 * Give each of a cluster's points a target on the shape.
 * Roles: 2 = atom (bigger dot), 1 = on the figure, 0 = free (stays in the cloud, dims).
 * Normals are zero for wireframe points, which turns shading off for them.
 */
export function assignShape(
  shape: Shape,
  count: number,
  rand: Rand,
): { offsets: Float32Array; normals: Float32Array; roles: Float32Array } {
  const offsets = new Float32Array(count * 3)
  const normals = new Float32Array(count * 3)
  const roles = new Float32Array(count)
  const put = (i: number, p: V3, n: V3, role: number) => {
    offsets.set(p, i * 3)
    normals.set(n, i * 3)
    roles[i] = role
  }
  const jitter = (r: number) => (rand() * 2 - 1) * r

  if (shape.kind === "surface") {
    const V = shape.vertices?.length ?? 0
    const perAtom = V ? Math.min(14, Math.max(2, Math.round((count * 0.03) / V))) : 0
    const atoms = Math.min(count, perAtom * V)
    const surface = Math.min(count - atoms, Math.round(count * 0.8))
    for (let i = 0; i < count; i++) {
      if (i < atoms && shape.vertices) {
        const v = shape.vertices[i % V]
        put(i, [v[0] + jitter(0.025), v[1] + jitter(0.025), v[2] + jitter(0.025)], norm(v), 2)
      } else if (i < atoms + surface) {
        const { p, n } = shape.sample(rand)
        put(i, p, n, 1)
      } else {
        put(i, [0, 0, 0], [0, 0, 0], 0)
      }
    }
    return { offsets, normals, roles }
  }

  const V = shape.vertices.length
  const perAtom = Math.min(30, Math.max(2, Math.round((count * 0.1) / V)))
  const atoms = Math.min(count, perAtom * V)
  const bonds = Math.min(count - atoms, Math.round(count * 0.6))
  const lengths = shape.edges.map(([a, b]) => {
    const p = shape.vertices[a]
    const q = shape.vertices[b]
    return Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])
  })
  const total = lengths.reduce((x, y) => x + y, 0)
  const cumulative: number[] = []
  lengths.reduce((acc, l) => {
    cumulative.push(acc + l)
    return acc + l
  }, 0)

  for (let i = 0; i < count; i++) {
    if (i < atoms) {
      const v = shape.vertices[i % V]
      put(i, [v[0] + jitter(0.03), v[1] + jitter(0.03), v[2] + jitter(0.03)], [0, 0, 0], 2)
    } else if (i < atoms + bonds) {
      const u = rand() * total
      let e = cumulative.findIndex((c) => c >= u)
      if (e < 0) e = shape.edges.length - 1
      const [a, b] = shape.edges[e]
      const t = rand()
      const A = shape.vertices[a]
      const B = shape.vertices[b]
      put(i, [A[0] + (B[0] - A[0]) * t + jitter(0.008), A[1] + (B[1] - A[1]) * t + jitter(0.008), A[2] + (B[2] - A[2]) * t + jitter(0.008)], [0, 0, 0], 1)
    } else {
      put(i, [0, 0, 0], [0, 0, 0], 0)
    }
  }
  return { offsets, normals, roles }
}
