import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import type { ClusterId } from "./content"

/**
 * The six cluster figures of the "solid" set as real geometry, in local units (roughly
 * within ±0.9, axis-aligned; the isometric tilt and spin are added later). SolidShapes
 * renders these meshes, and lib/shapes.ts scatters the dots over the very same surfaces,
 * so the dots always land exactly on the solid.
 *
 *  01 LLM platforms:        a chat bubble with three "typing" dots on its face
 *  02 Vision and streaming: a camera, lens forward, viewfinder on top
 *  03 Full stack:           three stacked slabs, interface over services over data
 *  04 Data and infra:       a database drum with its banded disks
 *  05 ML tooling:           a small neural network, three layers wired together
 *  06 Leadership:           the faceted icosahedron (formerly the vision figure)
 */

const PI = Math.PI

/** A thin rod from a to b. */
function rod(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const len = a.distanceTo(b)
  const g = new THREE.CylinderGeometry(r, r, len, 12, 1, true)
  const dir = b.clone().sub(a).normalize()
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
  g.applyQuaternion(q)
  const mid = a.clone().add(b).multiplyScalar(0.5)
  return g.translate(mid.x, mid.y, mid.z)
}

function chatBubble() {
  const body = new RoundedBoxGeometry(1.7, 1.1, 0.5, 5, 0.24).translate(0, 0.14, 0)
  // Tail at the lower left, pointing down and out.
  const tail = new THREE.ConeGeometry(0.26, 0.58, 32, 1).rotateZ(PI * 0.82).translate(-0.52, -0.52, 0)
  const dots = [-0.42, 0, 0.42].map((x) => new THREE.SphereGeometry(0.12, 24, 16).translate(x, 0.14, 0.26))
  return [body, tail, ...dots]
}

function camera() {
  const body = new RoundedBoxGeometry(1.5, 0.95, 0.8, 4, 0.12).translate(0, -0.05, -0.12)
  const barrel = new THREE.CylinderGeometry(0.36, 0.38, 0.42, 48, 1).rotateX(PI / 2).translate(0.1, -0.05, 0.47)
  const ring = new THREE.TorusGeometry(0.33, 0.05, 12, 48).translate(0.1, -0.05, 0.69)
  const glass = new THREE.SphereGeometry(0.3, 32, 16, 0, PI * 2, 0, PI * 0.32).rotateX(PI / 2).translate(0.1, -0.05, 0.4)
  const finder = new RoundedBoxGeometry(0.42, 0.22, 0.42, 3, 0.06).translate(-0.4, 0.5, -0.12)
  const rec = new THREE.SphereGeometry(0.07, 16, 12).translate(0.55, 0.3, 0.3)
  return [body, barrel, ring, glass, finder, rec]
}

function stack() {
  return [-0.5, 0, 0.5].map((y) => new RoundedBoxGeometry(1.45, 0.32, 1.45, 3, 0.07).translate(0, y, 0))
}

function database() {
  const drum = new THREE.CylinderGeometry(0.66, 0.66, 1.5, 72, 1)
  const bands = [-0.25, 0.25].map((y) => new THREE.TorusGeometry(0.665, 0.035, 10, 96).rotateX(PI / 2).translate(0, y, 0))
  return [drum, ...bands]
}

function network() {
  const layers: THREE.Vector3[][] = [
    [-0.5, 0, 0.5].map((y) => new THREE.Vector3(-0.8, y, 0)),
    [
      [0.36, 0.36],
      [0.36, -0.36],
      [-0.36, 0.36],
      [-0.36, -0.36],
    ].map(([y, z]) => new THREE.Vector3(0, y, z)),
    [-0.3, 0.3].map((y) => new THREE.Vector3(0.8, y, 0)),
  ]
  const nodes = layers.flat().map((p) => new THREE.SphereGeometry(0.18, 24, 16).translate(p.x, p.y, p.z))
  const links: THREE.BufferGeometry[] = []
  for (let l = 0; l < layers.length - 1; l++) for (const a of layers[l]) for (const b of layers[l + 1]) links.push(rod(a, b, 0.04))
  return [...nodes, ...links]
}

function icosahedron() {
  return [new THREE.IcosahedronGeometry(1, 0)] // detail 0 keeps flat facets
}

export function shapeGeometries(id: ClusterId): THREE.BufferGeometry[] {
  switch (id) {
    case "llm":
      return chatBubble()
    case "cv":
      return camera()
    case "fullstack":
      return stack()
    case "data":
      return database()
    case "mlops":
      return network()
    case "leadership":
      return icosahedron()
  }
}

/** Area-weighted sampler over a set of geometries: a point on the surface and its normal. */
export function surfaceSampler(geometries: THREE.BufferGeometry[]) {
  const tris: number[] = [] // 9 floats per triangle (positions)
  const nors: number[] = [] // 9 floats per triangle (vertex normals)
  const cum: number[] = []
  let total = 0
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  for (const g of geometries) {
    const pos = g.getAttribute("position")
    if (!g.getAttribute("normal")) g.computeVertexNormals()
    const nor = g.getAttribute("normal")
    const index = g.getIndex()
    const n = index ? index.count : pos.count
    for (let i = 0; i < n; i += 3) {
      const ia = index ? index.getX(i) : i
      const ib = index ? index.getX(i + 1) : i + 1
      const ic = index ? index.getX(i + 2) : i + 2
      a.fromBufferAttribute(pos, ia)
      b.fromBufferAttribute(pos, ib)
      c.fromBufferAttribute(pos, ic)
      const area = b.clone().sub(a).cross(c.clone().sub(a)).length() / 2
      if (area <= 1e-9) continue
      tris.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
      for (const k of [ia, ib, ic]) nors.push(nor.getX(k), nor.getY(k), nor.getZ(k))
      total += area
      cum.push(total)
    }
  }
  return (rand: () => number): { p: [number, number, number]; n: [number, number, number] } => {
    const u = rand() * total
    let lo = 0
    let hi = cum.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (cum[mid] < u) lo = mid + 1
      else hi = mid
    }
    const t = lo * 9
    const r1 = Math.sqrt(rand())
    const r2 = rand()
    const w0 = 1 - r1
    const w1 = r1 * (1 - r2)
    const w2 = r1 * r2
    const p: [number, number, number] = [0, 0, 0]
    const nn: [number, number, number] = [0, 0, 0]
    for (let k = 0; k < 3; k++) {
      p[k] = w0 * tris[t + k] + w1 * tris[t + 3 + k] + w2 * tris[t + 6 + k]
      nn[k] = w0 * nors[t + k] + w1 * nors[t + 3 + k] + w2 * nors[t + 6 + k]
    }
    const l = Math.hypot(nn[0], nn[1], nn[2]) || 1
    return { p, n: [nn[0] / l, nn[1] / l, nn[2] / l] }
  }
}
