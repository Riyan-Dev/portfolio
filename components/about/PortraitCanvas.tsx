"use client"

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber"
import { Suspense, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { withBase } from "@/lib/site"
import { aboutPage } from "@/lib/content"
import { Fluid } from "@/components/gl/fluid"

/**
 * The About hero's living picture, after the Lando Norris hero:
 *  - background: plain black with faint contour lines that drift slowly, bend with the
 *    pointer's fluid and light up white where it flows;
 *  - the portrait (black and white, edges fading into the dark);
 *  - the reveal: the pointer stirs a small GPU fluid (no circle), and wherever it flows
 *    the white helmet shows over the head (public/about/helmet.webp), its linings
 *    pulsing outward from the visor, with a thin light edge where the trail is sharp;
 *  - the ghost: a faint wireframe of the helmet always over the head, breathing, with a
 *    light sweeping down it (the "pulse" of the reference), hidden where the helmet shows.
 * Everything fades in on load (state.intro).
 *
 * Photo facts (pixels in the portrait, 941 × 1672): hair top 227, chin 995, head
 * centre x 480, hair 186–764 wide. Cut out with rembg (isnet-general-use) plus a
 * luminance matte for the hair, sides and bottom faded (see design/HANDOFF.md).
 */
const IMG = { w: 941, h: 1672 }
const PHOTO = { top: 227, chin: 995, cx: 480, hairW: 578 }
/** The helmet over the head, in photo pixels: visor (49% down the helmet) at eye level, chin bar just below the chin. */
const HELMET = { cx: 480, top: 196, h: 820, aspect: 900 / 962 }
const FOV = 30
const Z = 10
const VIEW_H = 2 * Z * Math.tan(((FOV / 2) * Math.PI) / 180)

/** Shared by everything in the canvas: pointer (NDC of the canvas box), fluid, intro progress. */
const state = {
  pointer: { x: 0, y: 0, px: 0, py: 0, moved: false, active: false, touch: false, at: 0 },
  fluid: null as Fluid | null,
  intro: 0,
  /** Where the picture leans: follows the pointer with a lag, or sways slowly on its own. */
  look: { x: 0, y: 0 },
}

/** Moves state.look toward the pointer (or an idle sway when there is no hover). Run once per frame. */
function updateLook(t: number, dt: number) {
  const p = state.pointer
  const hover = p.active && !p.touch
  const tx = hover ? p.x : Math.sin(t * 0.37) * 0.35
  const ty = hover ? p.y : Math.sin(t * 0.29 + 1.3) * 0.25
  const k = 1 - Math.exp(-dt * 2.2)
  state.look.x += (tx - state.look.x) * k
  state.look.y += (ty - state.look.y) * k
}

const WHITE = new THREE.Color(1, 1, 1)
const SOFT = new THREE.Color(0.8, 0.8, 0.8)

/** Photo framing in world units: the head about half the screen tall, its top about 12% down; on narrow screens the photo must still fit across. */
function frame(width: number, height: number) {
  const aspect = width / height
  const viewW = VIEW_H * aspect
  const imgAspect = IMG.w / IMG.h
  let h = (VIEW_H * 0.505) / ((PHOTO.chin - PHOTO.top) / IMG.h)
  if (h * imgAspect > viewW * 1.25) h = (viewW * 1.25) / imgAspect
  const w = h * imgAspect
  const headTopUv = 1 - PHOTO.top / IMG.h
  const y = VIEW_H * 0.38 - (headTopUv - 0.5) * h
  return { w, h, y, aspect, viewW }
}

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3)

// ---------------------------------------------------------------------------
// Fluid: the pointer's trail (drives the reveal and bends the background)
// ---------------------------------------------------------------------------
function FluidDriver({ mobile }: { mobile: boolean }) {
  const { gl, size } = useThree()
  const key = `${Math.round(size.width / 240)}x${Math.round(size.height / 240)}`
  const fluid = useMemo(() => {
    const f = new Fluid(gl, size.width, size.height, mobile ? { simRes: 64, dyeRes: 256, iterations: 10 } : { simRes: 96, dyeRes: 384, iterations: 14 })
    // A curly trail: it blooms behind the pointer and fades within about a second.
    f.velocityDissipation = 1.1
    f.dyeDissipation = 2.6
    f.curlStrength = 22
    return f
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, mobile, key])
  useEffect(() => {
    state.fluid = fluid
    return () => {
      state.fluid = null
      fluid.dispose()
    }
  }, [fluid])

  const idle = useRef({ x: 0.5, y: 0.58 })
  useFrame((st, dt) => {
    const p = state.pointer
    const now = performance.now()
    const wander = p.touch || !p.active || now - p.at > 5000
    if (wander) {
      // No hover (touch, or a still pointer): a slow trail of its own across the face.
      const t = st.clock.elapsedTime
      // Fast enough to leave a streak, never a round blob.
      const x = 0.5 + Math.sin(t * 0.7) * 0.17 + Math.sin(t * 1.9) * 0.04
      const y = 0.56 + Math.sin(t * 1.1 + 1.2) * 0.14
      const dx = x - idle.current.x
      const dy = y - idle.current.y
      idle.current.x = x
      idle.current.y = y
      if (state.intro > 0.6) fluid.splat(x, y, dx * 3000, dy * 3000, SOFT, 0.0021)
    } else if (p.moved) {
      const x = (p.x + 1) / 2
      const y = (p.y + 1) / 2
      const dx = (p.x - p.px) / 2
      const dy = (p.y - p.py) / 2
      if (Math.abs(dx) + Math.abs(dy) > 0.0002) fluid.splat(x, y, dx * 3200, dy * 3200, WHITE, 0.0028)
    }
    p.px = p.x
    p.py = p.y
    p.moved = false
    fluid.step(Math.min(dt, 1 / 30))
  }, -1)
  return null
}

// ---------------------------------------------------------------------------
// Background: drifting contour lines bent by the fluid, and two wandering glows
// ---------------------------------------------------------------------------
const bgFragment = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform vec2 uLook;
  uniform vec2 uRes;
  uniform sampler2D uVel;
  uniform sampler2D uDye;
  uniform vec3 uBg;
  uniform vec3 uLine;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 s = gl_FragCoord.xy / uRes;
    vec2 vel = texture2D(uVel, s).xy;
    float dye = texture2D(uDye, s).r;
    vec2 p = vec2(s.x * uRes.x / uRes.y, s.y) * 1.9;
    // Depth: the map slides a little against the portrait.
    p -= uLook * vec2(0.07, 0.045);
    // The pointer's fluid pushes the map around; the whole map drifts slowly.
    p -= vel * 0.00045;
    float f = fbm(p + vec2(uTime * 0.018, -uTime * 0.012));
    float bands = f * 16.0;
    float d = abs(fract(bands) - 0.5);
    float line = 1.0 - smoothstep(0.0, fwidth(bands) * 1.3, d);
    // Lines appear from the centre outward as the page loads.
    float reveal = 1.0 - smoothstep(uIntro * 1.4 - 0.3, uIntro * 1.4, length(s - vec2(0.5, 0.55)));
    vec3 col = uBg;
    col += uLine * line * 0.32 * reveal;
    // Where the fluid flows, the lines light up white.
    vec3 orb = vec3(0.62, 0.63, 0.66);
    // Kept softer along the bottom, where the name sits.
    col += orb * line * clamp(dye * 1.6, 0.0, 1.0) * 1.1 * (0.3 + 0.7 * smoothstep(0.08, 0.3, s.y));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`

function Background() {
  const { gl } = useThree()
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: bgFragment,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uTime: { value: 0 },
          uIntro: { value: 0 },
          uLook: { value: new THREE.Vector2() },
          uRes: { value: new THREE.Vector2(1, 1) },
          uVel: { value: null },
          uDye: { value: null },
          uBg: { value: new THREE.Color("#050608") },
          uLine: { value: new THREE.Color("#2a2f3a") },
        },
      }),
    [],
  )
  useEffect(() => () => material.dispose(), [material])
  useFrame((st, dt) => {
    updateLook(st.clock.elapsedTime, dt)
    const u = material.uniforms
    u.uTime.value += dt
    u.uIntro.value = easeOut(state.intro)
    ;(u.uLook.value as THREE.Vector2).set(state.look.x, state.look.y)
    gl.getDrawingBufferSize(u.uRes.value as THREE.Vector2)
    if (state.fluid) {
      u.uVel.value = state.fluid.velocityTexture
      u.uDye.value = state.fluid.texture
    }
  })
  return (
    <mesh frustumCulled={false} renderOrder={-1} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}

// ---------------------------------------------------------------------------
// The portrait, with the helmet revealed by the fluid
// ---------------------------------------------------------------------------
const portraitFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uHelmet;
  uniform sampler2D uGlow;     // r: linings, g: their halo, b: wireframe ghost
  uniform sampler2D uDye;
  uniform vec2 uRes;
  uniform vec4 uRect;          // helmet in photo uv: x0, y0 (bottom), width, height
  uniform vec2 uShift;         // a little parallax toward the pointer
  uniform float uTime;
  uniform float uIntro;
  varying vec2 vUv;

  void main() {
    vec4 c = texture2D(uMap, vUv);
    float dye = texture2D(uDye, gl_FragCoord.xy / uRes).r;
    // A crisp edge, so the helmet reads as solid rather than a milky blend with the face.
    float m = smoothstep(0.2, 0.3, dye);
    // A thin light rim only where the trail's edge is sharp, so fading trails don't leave a haze.
    float edge = clamp(fwidth(dye) * 18.0, 0.0, 1.0) * (1.0 - m) * smoothstep(0.03, 0.1, dye);

    vec2 hu = (vUv - uRect.xy - uShift) / uRect.zw;
    float inside = step(0.0, hu.x) * step(hu.x, 1.0) * step(0.0, hu.y) * step(hu.y, 1.0);
    vec4 hel = texture2D(uHelmet, hu) * inside;
    vec3 gw = texture2D(uGlow, hu).rgb * inside;

    // The linings pulse: a wave running out from the visor, and a slow breath under it.
    float dist = length((hu - vec2(0.5, 0.52)) * vec2(1.0, 1.07));
    float wave = pow(0.5 + 0.5 * sin(uTime * 2.6 - dist * 16.0), 2.0);
    float breath = 0.75 + 0.25 * sin(uTime * 1.3);
    float pulse = clamp(wave * breath, 0.0, 1.0);
    vec3 glowCol = vec3(0.96, 0.97, 1.0);
    vec3 hc = hel.rgb * (1.0 - gw.r * 0.35 * (1.0 - pulse));
    hc = mix(hc, glowCol, gw.r * pulse * 0.95);

    float ha = hel.a * m;
    vec3 pre = c.rgb * c.a;
    pre = mix(pre, hc, ha);
    float a = ha + c.a * (1.0 - ha);
    // Halo of the linings, slightly past the shell, only where the helmet is revealed.
    float halo = gw.g * pulse * m * 0.35;
    pre += glowCol * halo;
    a = max(a, clamp(halo, 0.0, 1.0));
    // The ghost: a faint wireframe of the helmet over the head, breathing, with a light
    // sweeping down it; it gives way wherever the real helmet is revealed.
    float sweep = smoothstep(0.1, 0.0, abs(hu.y - (1.15 - fract(uTime * 0.22) * 1.3)));
    float ghostBreath = 0.5 + 0.5 * sin(uTime * 1.9);
    float ghost = gw.b * (0.05 + 0.17 * ghostBreath + 0.3 * sweep) * (1.0 - smoothstep(0.0, 0.5, m));
    pre += glowCol * ghost;
    a = max(a, clamp(ghost, 0.0, 1.0));
    pre += glowCol * edge * 0.5 * hel.a;
    if (a < 0.004) discard;
    // Load-in: up from black.
    pre *= smoothstep(0.0, 1.0, uIntro);
    gl_FragColor = vec4(pre / a, a);
    #include <colorspace_fragment>
  }`

function Portrait() {
  const [map, helmet, glow] = useLoader(THREE.TextureLoader, [
    withBase(aboutPage.photo),
    withBase(aboutPage.helmet),
    withBase(aboutPage.helmetGlow),
  ])
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  helmet.colorSpace = THREE.SRGBColorSpace
  helmet.anisotropy = 4
  const { size, gl } = useThree()
  const { w, h, y } = frame(size.width, size.height)
  const mesh = useRef<THREE.Mesh>(null)
  const material = useMemo(() => {
    const hw = (HELMET.h * HELMET.aspect) / IMG.w
    const hh = HELMET.h / IMG.h
    return new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: portraitFragment,
      transparent: true,
      uniforms: {
        uMap: { value: map },
        uHelmet: { value: helmet },
        uGlow: { value: glow },
        uDye: { value: null },
        uRes: { value: new THREE.Vector2(1, 1) },
        uRect: { value: new THREE.Vector4(HELMET.cx / IMG.w - hw / 2, 1 - (HELMET.top + HELMET.h) / IMG.h, hw, hh) },
        uShift: { value: new THREE.Vector2() },
        uTime: { value: 0 },
        uIntro: { value: 0 },
      },
    })
  }, [map, helmet, glow])
  useEffect(() => () => material.dispose(), [material])
  useFrame((_, dt) => {
    // The intro runs once the photo is here: 1.8 s.
    state.intro = Math.min(1, state.intro + dt / 1.8)
    const u = material.uniforms
    u.uTime.value += dt
    u.uIntro.value = easeOut(state.intro)
    gl.getDrawingBufferSize(u.uRes.value as THREE.Vector2)
    if (state.fluid) u.uDye.value = state.fluid.texture
    // The helmet drifts a touch toward the pointer.
    const shift = u.uShift.value as THREE.Vector2
    const k = 1 - Math.exp(-dt * 4)
    shift.x += (state.look.x * 0.007 - shift.x) * k
    shift.y += (state.look.y * 0.005 - shift.y) * k
    const mo = mesh.current
    if (mo) {
      // A slow settle from slightly larger.
      mo.scale.setScalar(1 + 0.05 * (1 - easeOut(state.intro)))
      // The portrait leans toward the pointer: a small shift and a few degrees of tilt, so it
      // never sits still (with no hover it sways slowly on its own).
      const l = state.look
      mo.position.set(l.x * 0.09, y + l.y * 0.05, 0)
      mo.rotation.set(-l.y * 0.05, l.x * 0.08, 0)
    }
  })
  return (
    <mesh ref={mesh} position={[0, y, 0]} material={material} renderOrder={0}>
      <planeGeometry args={[w, h]} />
    </mesh>
  )
}

export default function PortraitCanvas({
  onReady,
  mobile = false,
  active = true,
}: {
  onReady?: () => void
  mobile?: boolean
  /** False once the hero has scrolled away: the canvas stops drawing until it returns. */
  active?: boolean
}) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    state.intro = 0
    const el = host.current
    if (!el) return
    const p = state.pointer
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * 2 - 1
      const y = -(((e.clientY - r.top) / r.height) * 2 - 1)
      if (!p.active) {
        p.px = x
        p.py = y
      }
      p.x = x
      p.y = y
      p.moved = true
      p.touch = e.pointerType === "touch"
      p.active = true
      p.at = performance.now()
    }
    const leave = () => {
      p.active = false
    }
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerdown", move, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    return () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", move)
      document.documentElement.removeEventListener("pointerleave", leave)
    }
  }, [])

  return (
    <div ref={host} className="absolute inset-0">
      <Canvas
        frameloop={active ? "always" : "never"}
        flat
        dpr={mobile ? [1, 1.5] : [1, 1.75]}
        camera={{ position: [0, 0, Z], fov: FOV, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        // Measure the unscaled box: the hero scales this container into a card, and a
        // transformed measurement would shrink the canvas a second time.
        resize={{ scroll: false, offsetSize: true }}
        style={{ position: "absolute", inset: 0 }}
        onCreated={() => requestAnimationFrame(() => onReady?.())}
      >
        <FluidDriver mobile={mobile} />
        <Background />
        <Suspense fallback={null}>
          <Portrait />
        </Suspense>
      </Canvas>
    </div>
  )
}
