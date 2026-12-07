// Point cloud shaders for the cave. Colours are linear (the canvas tone-maps and
// converts to sRGB in its OutputPass); points blend additively and feed the bloom.

export const pointVertex = /* glsl */ `
uniform float uTime;
uniform float uFocus;      // focused cluster index, -1 for none
uniform float uFocusMix;   // 0..1, animated
uniform float uPixelRatio;
uniform float uSize;
uniform float uDim;        // alpha kept by unfocused points while something is focused
uniform vec3 uMorphA;      // shape progress for clusters 0, 1, 2 (0 = cloud, 1 = shape)
uniform vec3 uMorphB;      // shape progress for clusters 3, 4, 5
uniform vec3 uCenters[6];  // cluster centres (cloud-local units)
uniform float uSpin;       // slow turn of the formed shapes, radians
uniform float uSolid;      // 1 when the figures have solid meshes (SolidShapes), 0 for wireframes
uniform float uCondense;   // 0..1 through the descent: dots spiral down onto the orb
uniform vec2 uRange;       // part of the descent over which they travel

attribute float aCluster;  // -1 = loose background point
attribute float aSeed;     // 0..1
attribute vec3 aShape;     // target on the cluster's shape, local to its centre, axis-aligned
attribute float aRole;     // 2 = atom (bigger dot), 1 = on the figure, 0 = free
attribute vec3 aNormal;    // surface normal for solid figures (zero for wireframes: no shading)
attribute vec3 aEnd;       // a point on the orb's surface (cloud-local units)

varying float vFocus;
varying float vAlpha;
varying float vT;
varying float vSeed;

vec3 centerOf(float i) {
  if (i < 0.5) return uCenters[0];
  if (i < 1.5) return uCenters[1];
  if (i < 2.5) return uCenters[2];
  if (i < 3.5) return uCenters[3];
  if (i < 4.5) return uCenters[4];
  return uCenters[5];
}

// Spin about Y, then the isometric tilt (45° + spin about Y, 35.26° about X).
vec3 isometric(vec3 o) {
  float a = 0.7854 + uSpin;
  o = vec3(o.x * cos(a) + o.z * sin(a), o.y, -o.x * sin(a) + o.z * cos(a));
  float b = 0.6155;
  return vec3(o.x, o.y * cos(b) - o.z * sin(b), o.y * sin(b) + o.z * cos(b));
}

void main() {
  float inCluster = step(0.0, aCluster);
  float shaped = step(0.5, aRole);
  float isAtom = step(1.5, aRole);

  // This point's cluster progress, then a per-point stagger so atoms arrive in waves.
  float m = dot(uMorphA, vec3(equal(vec3(aCluster), vec3(0.0, 1.0, 2.0))))
          + dot(uMorphB, vec3(equal(vec3(aCluster), vec3(3.0, 4.0, 5.0))));
  float k = clamp(m * 1.6 - aSeed * 0.6, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k) * shaped;

  // Idle drift: layered sines, different phase per point. Calms as the shape forms.
  vec3 p = position;
  float t = uTime * 0.18;
  float ph = aSeed * 6.2831;
  p += 0.09 * (1.0 - 0.92 * k) * vec3(
    sin(t + ph + p.y * 1.3),
    cos(t * 1.1 + ph * 2.0 + p.x * 1.1),
    sin(t * 0.9 + ph * 3.0 + p.z * 1.7)
  );
  // Once a solid stands behind them, the dots float just off its surface (no z-fighting).
  float solid = smoothstep(0.5, 0.92, m) * uSolid * shaped;
  if (shaped > 0.5) {
    p = mix(p, centerOf(aCluster) + isometric(aShape) + isometric(aNormal) * 0.05 * uSolid, k);
  }

  float hasNormal = step(0.5, length(aNormal)) * k;
  vec3 nView = normalize(normalMatrix * isometric(aNormal + vec3(0.0, 0.0, 1e-4)));
  float lit = max(dot(nView, normalize(vec3(-0.45, 0.7, 0.55))), 0.0);
  float shadow = 1.0 - lit;
  float facing = smoothstep(-0.15, 0.25, nView.z);
  float rim = pow(1.0 - abs(nView.z), 2.0);

  float isFocus = inCluster * (1.0 - step(0.5, abs(aCluster - uFocus)));
  vFocus = isFocus * uFocusMix;
  p.z += vFocus * 0.6; // the focused cluster comes forward slightly

  // The descent: every dot spirals down onto the orb (as in the finale).
  float span = uRange.y - uRange.x;
  float c = clamp((uCondense - uRange.x - aSeed * span * 0.35) / (span * 0.65), 0.0, 1.0);
  c = c * c * (3.0 - 2.0 * c);
  vec3 q = mix(p, aEnd, c);
  float ang = aSeed * 6.2831 + c * 5.0 + uTime * 0.15;
  q += vec3(cos(ang), 0.0, sin(ang)) * sin(c * 3.14159) * (1.4 + aSeed * 1.0);
  p = q;
  vT = c;
  vSeed = aSeed;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float size = uSize * (0.55 + aSeed * 0.9) * (1.0 + 0.3 * vFocus);
  size *= mix(1.0, mix(0.8, 2.3, isAtom), k);  // atoms swell
  size *= mix(1.0, mix(0.75, 1.3, shadow), hasNormal);
  // Grow more gently than true perspective, so dots stay dots when the camera flies in.
  gl_PointSize = size * uPixelRatio * pow(9.0 / -mv.z, 0.7);

  float base = mix(0.28, 0.75, inCluster);
  float dimOthers = mix(1.0, uDim, uFocusMix * (1.0 - isFocus));
  float freeFade = mix(1.0, 0.12, m * (1.0 - shaped) * inCluster); // loose points step back
  float stipple = mix(1.0, mix(0.5, 1.0, shadow) * mix(0.1, 1.0, facing) * (1.0 + 0.6 * rim), hasNormal);
  stipple = mix(stipple, 0.35, solid); // the solid takes over; its dots become a shimmer
  vAlpha = mix(base * dimOthers * freeFade * stipple, 0.9, c);
}
`

export const pointFragment = /* glsl */ `
uniform vec3 uInk;
uniform vec3 uAccent;
uniform vec3 uWarm;
uniform float uTime;
uniform float uOpacity;    // from the journey: dims behind text-heavy sections
uniform float uFade;       // end of the descent: dots fade to a faint shimmer on the orb
uniform float uMaskLeft;   // 0..1: fade dots under the text column on the left (tour)
uniform vec2 uResolution;  // drawing buffer size in device pixels

varying float vFocus;
varying float vAlpha;
varying float vT;
varying float vSeed;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.0, d) * vAlpha * uOpacity * uFade;
  a *= mix(1.0, smoothstep(0.38, 0.52, gl_FragCoord.x / uResolution.x), uMaskLeft);
  float twinkle = 0.78 + 0.22 * sin(uTime * 2.0 + vSeed * 60.0);
  vec3 col = mix(uInk, uAccent, vFocus);
  col = mix(col, uWarm, vT * 0.6);
  gl_FragColor = vec4(col * twinkle, a);
}
`
