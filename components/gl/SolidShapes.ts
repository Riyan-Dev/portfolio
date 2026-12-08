import * as THREE from "three"
import { clusters } from "@/lib/clusters"
import { shapeGeometries } from "@/lib/shape-geometry"
import { glowTexture, iridescentMaterial } from "./iridescent"
import { localCenter } from "./world"

/**
 * Solid versions of the "solid" shape set (lib/shapes.ts), in the orb's iridescent finish.
 * Each cluster's dots condense onto its figure's surface; once they are there the solid
 * fades in underneath, the dots step back to a faint shimmer, and a halo and a coloured
 * light switch on. The geometry comes from lib/shape-geometry.ts, the same surfaces the
 * dots are scattered over (local units, axis-aligned);
 * the isometric tilt and spin match isometric() in shaders.ts.
 */

const TILT = 0.6155 // 35.26° about X
const TURN = 0.7854 // 45° about Y
/** Same factor PointCloud uses to scale "surface" shape offsets. */
export const SOLID_SCALE = 1.9
/** Shape progress at which the solid starts / finishes fading in. */
export const REVEAL_FROM = 0.5
export const REVEAL_TO = 0.92

export type SolidShapes = {
  object: THREE.Group
  update: (state: { morph: Float32Array; focusIndex: number; focusMix: number; spin: number; time: number; enabled: boolean }) => void
  dispose: () => void
}

export function createSolidShapes(): SolidShapes {
  const object = new THREE.Group()
  const halo = glowTexture()
  const light = new THREE.PointLight(new THREE.Color("#c48cff"), 0, 7, 1.4)
  object.add(light)

  const items = clusters.map((c, i) => {
    const material = iridescentMaterial({ hue: i / clusters.length })
    const holder = new THREE.Group()
    holder.position.set(...localCenter(c))
    holder.scale.setScalar(c.spread * SOLID_SCALE)
    holder.rotation.order = "XYZ"
    holder.visible = false
    const meshes = shapeGeometries(c.id).map((g) => {
      const m = new THREE.Mesh(g, material)
      m.renderOrder = 1 // after the halo, before the dots
      holder.add(m)
      return m
    })
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: halo,
        color: new THREE.Color(i % 2 ? "#b98cff" : "#ff8fe6"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    sprite.position.set(...localCenter(c))
    sprite.scale.setScalar(c.spread * SOLID_SCALE * 3.4)
    sprite.renderOrder = 0
    sprite.visible = false
    object.add(holder, sprite)
    return { c, material, holder, meshes, sprite }
  })

  const ramp = (x: number) => {
    const t = Math.min(Math.max((x - REVEAL_FROM) / (REVEAL_TO - REVEAL_FROM), 0), 1)
    return t * t * (3 - 2 * t)
  }

  return {
    object,
    update({ morph, focusIndex, focusMix, spin, time, enabled }) {
      let strongest = -1
      let strongestReveal = 0
      for (const it of items) {
        const i = it.c.index
        const reveal = enabled ? ramp(morph[i]) : 0
        const on = reveal > 0.002
        it.holder.visible = on
        it.sprite.visible = on
        if (!on) continue
        // Same forward nudge the shader gives the focused cluster's dots.
        const z = localCenter(it.c)[2] + (i === focusIndex ? focusMix * 0.6 : 0)
        it.holder.position.z = z
        it.sprite.position.z = z
        it.holder.rotation.set(TILT, TURN + spin, 0)
        it.material.uniforms.uTime.value = time
        it.material.uniforms.uReveal.value = reveal
        // Write depth only once mostly opaque, so half-faded solids don't punch holes in the dots.
        it.material.depthWrite = reveal > 0.6
        ;(it.sprite.material as THREE.SpriteMaterial).opacity = reveal * 0.4
        if (reveal > strongestReveal) {
          strongestReveal = reveal
          strongest = i
        }
      }
      if (strongest >= 0) {
        const it = items[strongest]
        light.position.set(it.holder.position.x, it.holder.position.y, it.holder.position.z + 0.8)
      }
      light.intensity = strongestReveal * 9
    },
    dispose() {
      halo.dispose()
      for (const it of items) {
        it.material.dispose()
        ;(it.sprite.material as THREE.SpriteMaterial).dispose()
        for (const m of it.meshes) m.geometry.dispose()
      }
    },
  }
}
