import * as THREE from "three"

/**
 * A small GPU "stable fluids" solver (semi-Lagrangian advection, vorticity
 * confinement, Jacobi pressure solve) for the background under Selected work.
 * Velocity is simulated at a low resolution, dye (colour) at a higher one.
 * All passes draw a full-screen triangle pair into half-float render targets.
 */

const vertex = /* glsl */ `
  uniform vec2 texelSize;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  void main() {
    vUv = uv;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }`

const splat = /* glsl */ `
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - point;
    p.x *= aspectRatio;
    vec3 s = exp(-dot(p, p) / radius) * color;
    gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + s, 1.0);
  }`

const advection = /* glsl */ `
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 velTexel;
  uniform float dt;
  uniform float dissipation;
  varying vec2 vUv;
  void main() {
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * velTexel;
    gl_FragColor = texture2D(uSource, coord) / (1.0 + dissipation * dt);
  }`

const divergence = /* glsl */ `
  uniform sampler2D uVelocity;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  void main() {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    // Closed walls: reflect the velocity at the edges.
    if (vL.x < 0.0) L = -C.x;
    if (vR.x > 1.0) R = -C.x;
    if (vT.y > 1.0) T = -C.y;
    if (vB.y < 0.0) B = -C.y;
    gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
  }`

const curl = /* glsl */ `
  uniform sampler2D uVelocity;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  void main() {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
  }`

const vorticity = /* glsl */ `
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  void main() {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;
    vec2 v = texture2D(uVelocity, vUv).xy + force * dt;
    gl_FragColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
  }`

const pressure = /* glsl */ `
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float d = texture2D(uDivergence, vUv).x;
    gl_FragColor = vec4((L + R + B + T - d) * 0.25, 0.0, 0.0, 1.0);
  }`

const gradient = /* glsl */ `
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 v = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
    gl_FragColor = vec4(v, 0.0, 1.0);
  }`

const scale = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float value;
  varying vec2 vUv;
  void main() { gl_FragColor = value * texture2D(uTexture, vUv); }`

type Double = { read: THREE.WebGLRenderTarget; write: THREE.WebGLRenderTarget; swap: () => void }

function target(w: number, h: number) {
  return new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
  })
}
function double(w: number, h: number): Double {
  const d = {
    read: target(w, h),
    write: target(w, h),
    swap() {
      const t = d.read
      d.read = d.write
      d.write = t
    },
  }
  return d
}
function program(fragmentShader: string, uniforms: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader,
    uniforms: { texelSize: { value: new THREE.Vector2() }, ...uniforms },
    depthTest: false,
    depthWrite: false,
  })
}

export type FluidOptions = { simRes: number; dyeRes: number; iterations: number }

export class Fluid {
  /** Tunables, in the units of the classic WebGL fluid demos. */
  velocityDissipation = 0.8
  dyeDissipation = 0.7
  pressureDecay = 0.8
  curlStrength = 10

  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private scene = new THREE.Scene()
  private quad: THREE.Mesh
  private velocity: Double
  private dye: Double
  private pressure: Double
  private divergenceRT: THREE.WebGLRenderTarget
  private curlRT: THREE.WebGLRenderTarget
  private simTexel = new THREE.Vector2()
  private dyeTexel = new THREE.Vector2()
  private aspect = 1
  private p = {
    splat: program(splat, { uTarget: { value: null }, aspectRatio: { value: 1 }, color: { value: new THREE.Vector3() }, point: { value: new THREE.Vector2() }, radius: { value: 0.001 } }),
    advection: program(advection, { uVelocity: { value: null }, uSource: { value: null }, velTexel: { value: new THREE.Vector2() }, dt: { value: 0 }, dissipation: { value: 0 } }),
    divergence: program(divergence, { uVelocity: { value: null } }),
    curl: program(curl, { uVelocity: { value: null } }),
    vorticity: program(vorticity, { uVelocity: { value: null }, uCurl: { value: null }, curl: { value: 0 }, dt: { value: 0 } }),
    pressure: program(pressure, { uPressure: { value: null }, uDivergence: { value: null } }),
    gradient: program(gradient, { uPressure: { value: null }, uVelocity: { value: null } }),
    scale: program(scale, { uTexture: { value: null }, value: { value: 1 } }),
  }

  constructor(
    private gl: THREE.WebGLRenderer,
    width: number,
    height: number,
    private opts: FluidOptions,
  ) {
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.p.splat)
    this.quad.frustumCulled = false
    this.scene.add(this.quad)
    const [sw, sh] = this.size(opts.simRes, width, height)
    const [dw, dh] = this.size(opts.dyeRes, width, height)
    this.aspect = width / height
    this.velocity = double(sw, sh)
    this.pressure = double(sw, sh)
    this.divergenceRT = target(sw, sh)
    this.curlRT = target(sw, sh)
    this.dye = double(dw, dh)
    this.simTexel.set(1 / sw, 1 / sh)
    this.dyeTexel.set(1 / dw, 1 / dh)
  }

  /** The current colour field (linear RGB), for display. */
  get texture() {
    return this.dye.read.texture
  }

  /** The current velocity field (xy, sim units), e.g. to bend other things with the flow. */
  get velocityTexture() {
    return this.velocity.read.texture
  }

  private size(res: number, w: number, h: number): [number, number] {
    const a = w / h
    return a >= 1 ? [Math.round(res * a), res] : [res, Math.round(res / a)]
  }

  private run(material: THREE.ShaderMaterial, out: THREE.WebGLRenderTarget, texel: THREE.Vector2) {
    ;(material.uniforms.texelSize.value as THREE.Vector2).copy(texel)
    this.quad.material = material
    this.gl.setRenderTarget(out)
    this.gl.render(this.scene, this.camera)
  }

  /** Add a gaussian of velocity (dx, dy in sim units) and colour at uv point (x, y). */
  splat(x: number, y: number, dx: number, dy: number, color: THREE.Color | null, radius: number) {
    const s = this.p.splat
    s.uniforms.aspectRatio.value = this.aspect
    ;(s.uniforms.point.value as THREE.Vector2).set(x, y)
    s.uniforms.radius.value = radius
    const prev = this.gl.getRenderTarget()
    if (dx !== 0 || dy !== 0) {
      s.uniforms.uTarget.value = this.velocity.read.texture
      ;(s.uniforms.color.value as THREE.Vector3).set(dx, dy, 0)
      this.run(s, this.velocity.write, this.simTexel)
      this.velocity.swap()
    }
    if (color) {
      s.uniforms.uTarget.value = this.dye.read.texture
      ;(s.uniforms.color.value as THREE.Vector3).set(color.r, color.g, color.b)
      this.run(s, this.dye.write, this.dyeTexel)
      this.dye.swap()
    }
    this.gl.setRenderTarget(prev)
  }

  /** Empty, still water (used when the page scrolls back above the swirl). */
  clear() {
    const prev = this.gl.getRenderTarget()
    const s = this.p.scale
    s.uniforms.value.value = 0
    for (const [d, texel] of [
      [this.dye, this.dyeTexel],
      [this.velocity, this.simTexel],
      [this.pressure, this.simTexel],
    ] as const) {
      s.uniforms.uTexture.value = d.read.texture
      this.run(s, d.write, texel)
      d.swap()
    }
    this.gl.setRenderTarget(prev)
  }

  step(dt: number) {
    const prev = this.gl.getRenderTarget()
    const { p } = this

    p.curl.uniforms.uVelocity.value = this.velocity.read.texture
    this.run(p.curl, this.curlRT, this.simTexel)

    p.vorticity.uniforms.uVelocity.value = this.velocity.read.texture
    p.vorticity.uniforms.uCurl.value = this.curlRT.texture
    p.vorticity.uniforms.curl.value = this.curlStrength
    p.vorticity.uniforms.dt.value = dt
    this.run(p.vorticity, this.velocity.write, this.simTexel)
    this.velocity.swap()

    p.divergence.uniforms.uVelocity.value = this.velocity.read.texture
    this.run(p.divergence, this.divergenceRT, this.simTexel)

    p.scale.uniforms.uTexture.value = this.pressure.read.texture
    p.scale.uniforms.value.value = this.pressureDecay
    this.run(p.scale, this.pressure.write, this.simTexel)
    this.pressure.swap()

    p.pressure.uniforms.uDivergence.value = this.divergenceRT.texture
    for (let i = 0; i < this.opts.iterations; i++) {
      p.pressure.uniforms.uPressure.value = this.pressure.read.texture
      this.run(p.pressure, this.pressure.write, this.simTexel)
      this.pressure.swap()
    }

    p.gradient.uniforms.uPressure.value = this.pressure.read.texture
    p.gradient.uniforms.uVelocity.value = this.velocity.read.texture
    this.run(p.gradient, this.velocity.write, this.simTexel)
    this.velocity.swap()

    p.advection.uniforms.dt.value = dt
    ;(p.advection.uniforms.velTexel.value as THREE.Vector2).copy(this.simTexel)
    p.advection.uniforms.uVelocity.value = this.velocity.read.texture
    p.advection.uniforms.uSource.value = this.velocity.read.texture
    p.advection.uniforms.dissipation.value = this.velocityDissipation
    this.run(p.advection, this.velocity.write, this.simTexel)
    this.velocity.swap()

    p.advection.uniforms.uVelocity.value = this.velocity.read.texture
    p.advection.uniforms.uSource.value = this.dye.read.texture
    p.advection.uniforms.dissipation.value = this.dyeDissipation
    this.run(p.advection, this.dye.write, this.dyeTexel)
    this.dye.swap()

    this.gl.setRenderTarget(prev)
  }

  dispose() {
    for (const d of [this.velocity, this.dye, this.pressure]) {
      d.read.dispose()
      d.write.dispose()
    }
    this.divergenceRT.dispose()
    this.curlRT.dispose()
    for (const m of Object.values(this.p)) m.dispose()
    this.quad.geometry.dispose()
  }
}
