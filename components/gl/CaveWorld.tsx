"use client"

import { useFrame, useLoader, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { Reflector } from "three/examples/jsm/objects/Reflector.js"
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js"
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js"
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js"
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js"
import { withBase } from "@/lib/site"
import { Fluid } from "./fluid"
import { BOTTOM, FOV, ORB_CENTER, ORB_RADIUS, smoothstep, world } from "./world"

// The cave from the "Go deeper" finale, now the home page's whole world.

// ---------------------------------------------------------------------------
// Rocks: modelled in Blender (scripts/blender/deep_rocks.py), meshopt-compressed.
// The stones under the orb stay hidden until the descent reaches the bottom.
// ---------------------------------------------------------------------------
/**
 * Wall positions tuned around the clusters: the right wall comes in a little so the
 * figures sit centred in the gap; the left wall stays back so the leftmost figure
 * (the full-stack cube) never touches the rock.
 */
const WALL_NUDGE: Record<string, number> = { wall_left: -0.25, wall_back_left: -0.35, wall_right: -0.3, wall_back_right: -0.2 }

export function Rocks() {
  const gltf = useLoader(GLTFLoader, withBase("/models/deep-rocks.glb"), (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder)
  })
  const walls = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#4a505e"),
        roughness: 0.5,
        metalness: 0.3,
        vertexColors: true, // baked ambient occlusion
        envMapIntensity: 0.55,
      }),
    [],
  )
  const stones = useMemo(() => {
    const m = walls.clone()
    m.transparent = true
    m.opacity = 0
    return m
  }, [walls])
  const stoneMeshes = useRef<THREE.Object3D[]>([])

  useEffect(() => {
    const list: THREE.Object3D[] = []
    gltf.scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      // Node names come from the Blender script; meshes sit under their named node.
      const name = mesh.name.startsWith("pedestal") || mesh.parent?.name.startsWith("pedestal") ? "pedestal" : mesh.name
      if (name === "pedestal") {
        mesh.material = stones
        list.push(mesh)
      } else {
        mesh.material = walls
      }
    })
    for (const [name, dx] of Object.entries(WALL_NUDGE)) {
      const o = gltf.scene.getObjectByName(name)
      if (o && !o.userData.nudged) {
        o.position.x += dx
        o.userData.nudged = true
      }
    }
    stoneMeshes.current = list
    return () => {
      walls.dispose()
      stones.dispose()
    }
  }, [gltf, walls, stones])

  useFrame(() => {
    const f = smoothstep(BOTTOM.floorIn[0], BOTTOM.floorIn[1], world.bottom)
    stones.opacity = f
    stones.depthWrite = f > 0.95
    for (const m of stoneMeshes.current) m.visible = f > 0.001
  })
  return <primitive object={gltf.scene} />
}

// ---------------------------------------------------------------------------
// Water: a planar mirror with a light ripple, fading into the dark.
// Only rendered once the descent nears the bottom (it costs a second render).
// ---------------------------------------------------------------------------
const waterShader = {
  uniforms: {
    color: { value: new THREE.Color(0x8a8f9c) },
    tDiffuse: { value: null as THREE.Texture | null },
    textureMatrix: { value: new THREE.Matrix4() },
    uTime: { value: 0 },
    uFade: { value: 0 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorld;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uFade;
    varying vec4 vUv;
    varying vec3 vWorld;
    float wave(vec2 p) {
      return sin(p.x * 3.1 + uTime * 0.6) * 0.5 + sin(p.y * 4.3 - uTime * 0.8) * 0.5 + sin((p.x + p.y) * 7.0 + uTime * 1.1) * 0.25;
    }
    void main() {
      vec2 d = vec2(wave(vWorld.xz), wave(vWorld.zx + 3.0)) * 0.014;
      vec4 uv = vUv;
      uv.xy += d * uv.w;
      vec3 base = texture2DProj(tDiffuse, uv).rgb;
      float fade = smoothstep(9.0, 1.5, length(vWorld.xz));
      gl_FragColor = vec4(base * color * fade * uFade, 1.0);
    }`,
}

export function Water({ resolution }: { resolution: number }) {
  const { size, gl } = useThree()
  const mirror = useMemo(() => {
    const w = Math.round(size.width * gl.getPixelRatio() * resolution)
    const h = Math.round(size.height * gl.getPixelRatio() * resolution)
    const r = new Reflector(new THREE.PlaneGeometry(26, 26), {
      clipBias: 0.003,
      color: 0x8a8f9c, // Reflector overrides the shader's own color uniform with this
      textureWidth: w,
      textureHeight: h,
      shader: waterShader,
    })
    r.rotation.x = -Math.PI / 2
    r.position.y = -0.02
    r.visible = false
    return r
    // Rebuilt only on a real resolution change; size changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolution])
  useEffect(() => {
    mirror.getRenderTarget().setSize(Math.round(size.width * gl.getPixelRatio() * resolution), Math.round(size.height * gl.getPixelRatio() * resolution))
  }, [mirror, size, gl, resolution])
  useEffect(() => () => mirror.dispose(), [mirror])
  useFrame((_, dt) => {
    const u = (mirror.material as THREE.ShaderMaterial).uniforms
    u.uTime.value += dt
    const f = smoothstep(BOTTOM.floorIn[0], BOTTOM.floorIn[1], world.bottom)
    u.uFade.value = f
    mirror.visible = f > 0.001
  })
  return <primitive object={mirror} />
}

// ---------------------------------------------------------------------------
// Orb: iridescent swirl with a glossy rim, revealed as the dots arrive.
// ---------------------------------------------------------------------------
export function Orb() {
  const light = useRef<THREE.PointLight>(null)
  const mesh = useRef<THREE.Mesh>(null)
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uPink: { value: new THREE.Color("#ff3dd8") },
          uBlue: { value: new THREE.Color("#3d7bff") },
          uLilac: { value: new THREE.Color("#c9b8ff") },
        },
        vertexShader: /* glsl */ `
          varying vec3 vN;
          varying vec3 vView;
          void main() {
            vec4 world = modelMatrix * vec4(position, 1.0);
            vN = normalize(mat3(modelMatrix) * normal);
            vView = normalize(cameraPosition - world.xyz);
            gl_Position = projectionMatrix * viewMatrix * world;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uReveal;
          uniform vec3 uPink;
          uniform vec3 uBlue;
          uniform vec3 uLilac;
          varying vec3 vN;
          varying vec3 vView;
          void main() {
            vec3 n = normalize(vN);
            float t = uTime * 0.22;
            float a = sin(n.x * 2.3 + t) + sin(n.y * 3.1 - t * 1.3) + sin(n.z * 2.7 + t * 0.7);
            float b = sin((n.x + n.y) * 3.7 - t * 0.9) + sin((n.y - n.z) * 2.9 + t * 1.1);
            vec3 col = mix(uBlue, uPink, smoothstep(-1.4, 1.4, a));
            col = mix(col, uLilac, smoothstep(-1.0, 1.4, b) * 0.65);
            float fres = pow(1.0 - max(dot(n, vView), 0.0), 2.4);
            col = mix(col, vec3(1.0), fres * 0.55);
            vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
            col += pow(max(dot(reflect(-L, n), vView), 0.0), 28.0) * 0.8;
            gl_FragColor = vec4(col * (0.72 + 0.16 * uReveal), uReveal);
          }`,
      }),
    [],
  )
  useEffect(() => () => material.dispose(), [material])
  useFrame((state, dt) => {
    const reveal = smoothstep(BOTTOM.orbIn[0], BOTTOM.orbIn[1], world.bottom)
    material.uniforms.uTime.value += dt
    material.uniforms.uReveal.value = reveal
    if (mesh.current) mesh.current.visible = reveal > 0.001
    if (light.current) {
      const t = state.clock.elapsedTime * 0.3
      light.current.intensity = 7 * reveal
      light.current.color.setRGB(0.75 + 0.25 * Math.sin(t), 0.45, 0.85 + 0.15 * Math.cos(t))
    }
  })
  return (
    <group position={ORB_CENTER}>
      <mesh ref={mesh} material={material} renderOrder={2} visible={false}>
        <sphereGeometry args={[ORB_RADIUS, 96, 64]} />
      </mesh>
      <pointLight ref={light} distance={7} decay={1.6} intensity={0} />
    </group>
  )
}

// ---------------------------------------------------------------------------
// The fluid under Selected work. Partway into the dive a small swirl starts inside
// the orb's reflection: its colour is clipped to the reflection (never over the rocks)
// and follows it as the camera sinks. Then the cave fades to dark water, and only
// once it is gone does the fluid open up to the whole screen.
// ---------------------------------------------------------------------------
const fluidBlend = {
  uniforms: {
    tDiffuse: { value: null },
    tDye: { value: null as THREE.Texture | null },
    uMix: { value: 0 },
    uDyeOn: { value: 0 },
    uOpen: { value: 0 },
    uOrb: { value: new THREE.Vector2(0.5, 0.5) },
    uOrbR: { value: 0.1 },
    uShift: { value: new THREE.Vector2() },
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tDye;
    uniform float uMix;
    uniform float uDyeOn;  // 0..1: the swirl's colour is on
    uniform float uOpen;   // 0..1: from clipped to the reflection, to the whole screen
    uniform vec2 uOrb;     // the orb reflection's centre (uv)
    uniform float uOrbR;   // and radius (screen-height units)
    uniform vec2 uShift;   // how far the reflection has moved since the swirl started
    uniform float uTime;
    uniform vec2 uRes;
    varying vec2 vUv;
    float caustic(vec2 p, float t) {
      float v = sin(p.x * 1.7 + t * 0.6 + sin(p.y * 2.3 - t * 0.4));
      v += sin(p.y * 1.9 - t * 0.5 + sin(p.x * 2.9 + t * 0.3));
      return pow(0.5 + 0.25 * v, 3.0);
    }
    void main() {
      vec3 scene = texture2D(tDiffuse, vUv).rgb;
      if (uMix <= 0.0 && uDyeOn <= 0.0) { gl_FragColor = vec4(scene, 1.0); return; }
      vec3 dye = texture2D(tDye, vUv - uShift).rgb;
      vec2 o = vUv - uOrb;
      o.x *= uRes.x / uRes.y;
      float inOrb = smoothstep(uOrbR * 0.9, uOrbR * 0.65, length(o));
      dye *= mix(inOrb, 1.0, uOpen) * uDyeOn;
      vec2 p = vec2(vUv.x * uRes.x / uRes.y, vUv.y) * 3.0;
      vec3 water = vec3(0.0035, 0.004, 0.008) + vec3(0.006, 0.008, 0.024) * caustic(p, uTime * 0.4);
      gl_FragColor = vec4(mix(scene, water, uMix) + dye, 1.0);
    }`,
}

/** Orb colours for the fluid (linear). */
const PALETTE = ["#ff3dd8", "#3d7bff", "#c9b8ff", "#b46bff"].map((c) => new THREE.Color(c))
const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)]
/** Dive progress at which the swirl starts inside the orb's reflection. */
const SWIRL_AT = 0.5

// ---------------------------------------------------------------------------
// Light, environment and post-processing.
// The last pass also lays soft scrims behind the page's text (left column,
// phone headline) and dims the cave behind Proof / About.
// ---------------------------------------------------------------------------
const finish = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uLeft: { value: 0 },
    uSides: { value: 0 },
    uBottom: { value: 0 },
    uTop: { value: 0 },
    uDim: { value: 1 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uLeft;
    uniform float uSides;
    uniform float uBottom;
    uniform float uTop;
    uniform float uDim;
    varying vec2 vUv;
    float rand(vec2 c) { return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float d = distance(vUv, vec2(0.5));
      c.rgb *= mix(1.0, 0.25, smoothstep(0.35, 0.85, d));
      c.rgb *= 1.0 - uLeft * (1.0 - smoothstep(0.12, 0.5, vUv.x));
      c.rgb *= 1.0 - uTop * smoothstep(0.35, 0.75, vUv.y);
      c.rgb *= 1.0 - uSides * (1.0 - smoothstep(0.08, 0.42, min(vUv.x, 1.0 - vUv.x)));
      c.rgb *= 1.0 - uBottom * (1.0 - smoothstep(0.05, 0.45, vUv.y));
      c.rgb *= uDim;
      c.rgb += (rand(vUv * 1000.0 + fract(uTime)) - 0.5) * 0.035;
      gl_FragColor = c;
    }`,
}

export function Stage({ mobile }: { mobile: boolean }) {
  const { gl, scene, camera, size } = useThree()
  const bloom = !mobile
  const pointer = useRef({ x: 0, y: 0, px: 0, py: 0, moved: false, has: false })
  const fluidState = useRef({ seeded: false, idle: 0, age: 0 })
  const worldGroup = useRef<THREE.Object3D | null>(null)
  const mirror = useMemo(() => new THREE.Vector3(), [])
  const orb = useRef({ now: new THREE.Vector2(0.5, 0.5), seed: new THREE.Vector2(0.5, 0.5), r: 0.1 })

  // The simulation is rebuilt only on a real change of screen class or a large resize.
  const sizeKey = `${Math.round(size.width / 240)}x${Math.round(size.height / 240)}`
  const fluid = useMemo(
    () => new Fluid(gl, size.width, size.height, mobile ? { simRes: 80, dyeRes: 360, iterations: 12 } : { simRes: 128, dyeRes: 640, iterations: 20 }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gl, mobile, sizeKey],
  )
  useEffect(() => () => fluid.dispose(), [fluid])

  useEffect(() => {
    const p = pointer.current
    const on = (e: PointerEvent) => {
      if (!p.has) {
        p.px = e.clientX
        p.py = e.clientY
        p.has = true
      }
      p.x = e.clientX
      p.y = e.clientY
      p.moved = true
    }
    window.addEventListener("pointermove", on, { passive: true })
    return () => window.removeEventListener("pointermove", on)
  }, [])

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    scene.environmentIntensity = 0.3
    scene.background = new THREE.Color("#050608")
    // Far walls fall away into the dark (only the rocks use fog; the shaders ignore it).
    scene.fog = new THREE.FogExp2("#050608", 0.055)
    return () => {
      scene.environment = null
      scene.fog = null
      env.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])

  const composer = useMemo(() => {
    const c = new EffectComposer(gl)
    c.addPass(new RenderPass(scene, camera))
    c.addPass(new ShaderPass(fluidBlend))
    if (bloom) c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), 0.45, 0.6, 0.7))
    c.addPass(new OutputPass()) // tone mapping + sRGB
    c.addPass(new ShaderPass(finish)) // after output, so grain is even in the shadows
    return c
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera, bloom])
  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio())
    composer.setSize(size.width, size.height)
  }, [composer, gl, size])
  useEffect(() => () => composer.dispose(), [composer])

  // Priority 1: this callback renders the frame, replacing R3F's default render.
  useFrame((state, dt) => {
    // --- Fluid -------------------------------------------------------------
    const f = world.fluid // the cave → dark water crossfade (CameraRig)
    const blend = composer.passes[1] as ShaderPass
    const bu = blend.uniforms
    bu.uMix.value = f
    bu.uTime.value = state.clock.elapsedTime
    ;(bu.uRes.value as THREE.Vector2).set(size.width, size.height)
    if (!worldGroup.current) worldGroup.current = scene.getObjectByName("cave-world") ?? null
    // Once the fluid covers the screen, the cave itself needn't render.
    if (worldGroup.current) worldGroup.current.visible = f < 0.999
    const fs = fluidState.current
    const p = pointer.current
    const o = orb.current

    // Where the orb's reflection is on screen (its mirror image under the water).
    if (f < 0.999) {
      mirror.set(ORB_CENTER.x, -ORB_CENTER.y, ORB_CENTER.z)
      const dist = camera.position.distanceTo(mirror)
      mirror.project(camera)
      o.now.set((mirror.x + 1) / 2, (mirror.y + 1) / 2)
      o.r = ORB_RADIUS / (dist * Math.tan(((FOV / 2) * Math.PI) / 180)) / 2
    }

    if (world.dive >= SWIRL_AT) {
      if (!fs.seeded) {
        // A small swirl in the orb's own colours, inside its reflection.
        fs.seeded = true
        fs.age = 0
        o.seed.copy(o.now)
        const a = size.width / size.height
        const r = o.r * 0.3
        const sr = (o.r * 0.32) ** 2
        fluid.splat(o.seed.x - r / a, o.seed.y, 0, 90, PALETTE[0].clone().multiplyScalar(0.28), sr)
        fluid.splat(o.seed.x + r / a, o.seed.y, 0, -90, PALETTE[1].clone().multiplyScalar(0.28), sr)
        fluid.splat(o.seed.x, o.seed.y + r, -60, 0, PALETTE[2].clone().multiplyScalar(0.18), sr * 0.7)
      }
      fs.age += dt
      bu.uDyeOn.value = Math.min(1, fs.age / 0.6)
      // Clip the colour to the reflection (following it) until the cave has gone.
      ;(bu.uOrb.value as THREE.Vector2).copy(o.now)
      bu.uOrbR.value = o.r
      ;(bu.uShift.value as THREE.Vector2).subVectors(o.now, o.seed)
      bu.uOpen.value = smoothstep(0.9, 1, f)
      const shift = bu.uShift.value as THREE.Vector2

      // Pointer: only once the reflection has fully gone (the cave is no longer drawn).
      if (p.moved && f >= 0.999) {
        const x = p.x / size.width - shift.x
        const y = 1 - p.y / size.height - shift.y
        const dx = (p.x - p.px) / size.width
        const dy = -(p.y - p.py) / size.height
        if (Math.abs(dx) + Math.abs(dy) > 0.0004) {
          // A soft push and a wide, faint wake in the orb colours.
          fluid.splat(x, y, dx * 2400, dy * 2400, pick().clone().multiplyScalar(0.045), 0.004)
        }
        p.px = p.x
        p.py = p.y
      } else if (f < 0.999) {
        p.px = p.x
        p.py = p.y
      }
      p.moved = false
      // Idle: an occasional slow stir, so the water never looks frozen.
      fs.idle += dt
      if (fs.idle > 3.5 && f >= 0.999) {
        fs.idle = 0
        const ang = Math.random() * Math.PI * 2
        fluid.splat(0.15 + Math.random() * 0.7, 0.15 + Math.random() * 0.7, Math.cos(ang) * 70, Math.sin(ang) * 70, pick().clone().multiplyScalar(0.05), 0.008)
      }
      // Simulated at 60% speed: slower, smoother water.
      fluid.step(Math.min(dt, 1 / 30) * 0.6)
      bu.tDye.value = fluid.texture
    } else {
      if (fs.seeded) fluid.clear()
      fs.seeded = false
      bu.uDyeOn.value = 0
      bu.uOpen.value = 0
      p.px = p.x
      p.py = p.y
      p.moved = false
    }

    const pass = composer.passes[composer.passes.length - 1] as ShaderPass
    const u = pass.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uLeft.value = world.desktop ? Math.max(world.hero * 0.55, world.tour * 0.7) : 0
    // The results play during the descent: darker sides on desktop, a darker floor on phones;
    // then the row gathers at the top, so the top darkens instead.
    const results = smoothstep(0.15, 0.3, world.bottom)
    const row = smoothstep(0.74, 0.88, world.bottom)
    u.uTop.value = Math.max(world.desktop ? 0 : world.hero * 0.55, row * 0.45)
    u.uSides.value = world.desktop ? results * 0.45 * (1 - row) * (1 - f) : 0
    u.uBottom.value = world.desktop ? 0 : results * 0.5 * (1 - row) * (1 - f)
    u.uTop.value *= 1 - f
    u.uDim.value = 1 - world.backdrop * 0.5
    composer.render(dt)
  }, 1)

  return (
    <>
      {/* Cool skylight from the opening above, and a faint fill from the viewer's side. */}
      <directionalLight position={[0, 10, -6]} intensity={1.5} color="#b9c3ff" />
      <directionalLight position={[-6, 4, 6]} intensity={0.22} color="#8090b0" />
    </>
  )
}
