import * as THREE from "three"

/**
 * The orb's look as a reusable material: a slow pink/blue/lilac swirl driven by the
 * surface normal, a white fresnel rim and one soft highlight. Unlit, so it reads
 * the same in the hero (flat, no tone mapping) and in the finale (tone mapped).
 * `uReveal` fades it in; `uHue` (0..1) rotates the palette per object.
 */
export function iridescentMaterial({ hue = 0, gain = 0.82 }: { hue?: number; gain?: number } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uHue: { value: hue },
      uGain: { value: gain },
      uPink: { value: new THREE.Color("#ff3dd8") },
      uBlue: { value: new THREE.Color("#3d7bff") },
      uLilac: { value: new THREE.Color("#c9b8ff") },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vView;
      varying vec3 vObjN;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vObjN = normal;
        vView = normalize(cameraPosition - world.xyz);
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uReveal;
      uniform float uHue;
      uniform float uGain;
      uniform vec3 uPink;
      uniform vec3 uBlue;
      uniform vec3 uLilac;
      varying vec3 vN;
      varying vec3 vView;
      varying vec3 vObjN;
      void main() {
        vec3 n = normalize(vN);
        // Swirl in object space so the colours turn with the object.
        vec3 o = normalize(vObjN);
        float t = uTime * 0.22 + uHue * 6.2831;
        float a = sin(o.x * 2.3 + t) + sin(o.y * 3.1 - t * 1.3) + sin(o.z * 2.7 + t * 0.7);
        float b = sin((o.x + o.y) * 3.7 - t * 0.9) + sin((o.y - o.z) * 2.9 + t * 1.1);
        vec3 col = mix(uBlue, uPink, smoothstep(-1.4, 1.4, a));
        col = mix(col, uLilac, smoothstep(-1.0, 1.4, b) * 0.65);
        float fres = pow(1.0 - max(dot(n, vView), 0.0), 2.4);
        col = mix(col, vec3(1.0), fres * 0.55);
        vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
        col += pow(max(dot(reflect(-L, n), vView), 0.0), 28.0) * 0.8;
        gl_FragColor = vec4(col * uGain, uReveal);
        #include <colorspace_fragment>
      }`,
  })
}

/** A soft radial glow (canvas texture) used as a halo behind iridescent objects. */
export function glowTexture(size = 128) {
  const c = document.createElement("canvas")
  c.width = c.height = size
  const g = c.getContext("2d")
  if (g) {
    const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    r.addColorStop(0, "rgba(255,255,255,0.9)")
    r.addColorStop(0.25, "rgba(255,255,255,0.35)")
    r.addColorStop(0.6, "rgba(255,255,255,0.08)")
    r.addColorStop(1, "rgba(255,255,255,0)")
    g.fillStyle = r
    g.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
