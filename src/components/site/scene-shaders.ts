/** GLSL for the shared water scene: caustics backdrop, surface sheet, bubbles and finish wall. */

export const FULLSCREEN_VERTEX = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

const NOISE = /* glsl */ `
float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(19.7, 7.3);
    a *= 0.5;
  }
  return v;
}
// Two crossing wave trains; ph loops every 20 seconds
float surf(vec2 p, float ph) {
  float h = sin(p.x * 1.1 + ph + sin(p.y * 0.9 + ph) * 1.6) * 0.5;
  h += sin(p.y * 1.4 - ph + sin(p.x * 0.7 - ph) * 1.4) * 0.5;
  h += sin((p.x + p.y) * 0.8 + 2.0 * ph) * 0.3;
  return h / 1.3;
}
`;

/** Low-intensity pool caustics. Colour and scale follow the camera's journey (uProgress). */
export const CAUSTICS_FRAGMENT = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uProgress;
uniform vec2 uDrift;
uniform vec4 uRipples[6]; // xy = position (css px, origin bottom-left), z = birth time, w = strength
${NOISE}

float rippleHeight(vec2 p, float t) {
  float h = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 r = uRipples[i];
    float age = t - r.z;
    if (age < 0.0 || age > 4.0 || r.w <= 0.0) continue;
    float ring = length(p - r.xy) - age * 240.0;
    h += sin(ring * 0.16) * exp(-ring * ring / 3200.0) * r.w * exp(-age * 1.5);
  }
  return h;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  float ph = uTime * 0.314159; // 2*pi / 20s
  float rip = rippleHeight(gl_FragCoord.xy / uDpr, uTime);

  float depth = smoothstep(0.0, 0.28, uProgress);
  float lane = smoothstep(0.2, 0.7, uProgress);
  float finish = smoothstep(0.68, 1.0, uProgress);

  vec3 navy = vec3(0.024, 0.051, 0.122);
  vec3 blue = vec3(0.036, 0.094, 0.215);
  vec3 soft = vec3(0.30, 0.52, 1.0);
  vec3 aqua = vec3(0.18, 0.902, 0.839);

  vec3 col = mix(navy, blue, lane * 0.85);
  col *= 0.82 + 0.34 * uv.y;                       // light always comes from above
  col += soft * 0.05 * (1.0 - depth) * uv.y * uv.y; // glow of the surface at the top of the page
  col += aqua * 0.03 * finish * (0.4 + uv.y);

  vec2 p = vec2(uv.x * aspect, uv.y) * mix(4.6, 6.4, depth) + uDrift + rip * 0.22;
  float w1 = surf(p, ph);
  float w2 = surf(p * 1.9 + vec2(3.1, 1.7), ph + 1.3);
  float c = pow(max(1.0 - abs(w1), 0.0), 6.0) * 0.7 + pow(max(1.0 - abs(w2), 0.0), 7.0) * 0.5;
  c *= 0.5 + 0.65 * fbm(p * 0.5 + vec2(cos(ph), sin(ph)) * 0.7);
  c = clamp(c + abs(rip) * 0.25, 0.0, 1.0);

  float light = mix(0.6 + 0.5 * uv.y, 0.8, depth);
  col += soft * c * 0.13 * light;
  col += aqua * c * c * (0.035 + 0.045 * finish);

  gl_FragColor = vec4(col, 1.0);
}
`;

/** Hero: a sheet of points seen from just below the pool surface. */
export const SHEET_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uSink;
uniform float uDpr;
uniform float uAspect;
uniform vec2 uPointer;
uniform float uPointerActive;
attribute float aSeed;
varying float vAlpha;
varying float vMix;

void main() {
  vec3 p = position;
  float w = sin(p.x * 0.45 + uTime * 0.6) * 0.34
          + sin(p.z * 0.6 - uTime * 0.45 + p.x * 0.2) * 0.3
          + sin((p.x + p.z) * 0.9 + uTime * 0.8) * 0.12;
  p.y += w;
  p.x += sin(uTime * 0.2 + aSeed * 6.28) * 0.18;
  p.z += cos(uTime * 0.17 + aSeed * 9.1) * 0.18;

  // scrolling: the sheet breaks up and sinks into the pool
  float s = uSink * uSink;
  p.y -= s * (1.0 + aSeed * 9.0);
  p.x += s * sin(aSeed * 40.0) * 2.2;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  float dist = -mv.z;

  // cursor: push points away in a ripple, in screen space
  vec2 ndc = clip.xy / clip.w;
  vec2 d = ndc - uPointer;
  d.x *= uAspect;
  float r = length(d);
  vec2 dir = d / max(r, 0.0001);
  dir.x /= uAspect;
  float push = exp(-r * r / 0.05) * 0.2 + sin(r * 24.0 - uTime * 6.0) * 0.012 * exp(-r * 3.5);
  ndc += dir * push * uPointerActive;
  clip.xy = ndc * clip.w;

  gl_Position = clip;
  gl_PointSize = clamp(uDpr * (26.0 + aSeed * 30.0) / max(dist, 0.5), 1.0, 22.0 * uDpr);
  float crest = 0.5 + 0.5 * w / 0.76;
  vAlpha = smoothstep(40.0, 16.0, dist) * smoothstep(1.2, 4.0, dist) * (0.35 + 0.65 * crest) * (1.0 - smoothstep(0.55, 1.0, uSink));
  vMix = clamp(crest * 0.7 + aSeed * 0.5 - 0.2, 0.0, 1.0);
}
`;

export const SHEET_FRAGMENT = /* glsl */ `
precision highp float;
varying float vAlpha;
varying float vMix;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.0, d);
  a = a * a * vAlpha * 0.55;
  vec3 col = mix(vec3(0.184, 0.42, 1.0), vec3(0.18, 0.902, 0.839), vMix);
  gl_FragColor = vec4(col, a);
}
`;

/** Bubbles and suspended droplets: near ones larger and blurrier. */
export const BUBBLE_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uDpr;
attribute float aSize;
attribute float aSeed;
varying float vBlur;
varying float vAlpha;
varying float vMix;
void main() {
  vec3 p = position;
  p.x += sin(uTime * 0.6 + aSeed * 30.0) * 0.12;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float depth = -mv.z;
  gl_Position = projectionMatrix * mv;
  vBlur = smoothstep(9.0, 2.0, depth);
  gl_PointSize = clamp(aSize * uDpr * 30.0 / max(depth, 0.6), 1.5, 64.0 * uDpr);
  vAlpha = smoothstep(24.0, 15.0, depth) * smoothstep(0.7, 1.8, depth);
  vMix = aSeed;
}
`;

export const BUBBLE_FRAGMENT = /* glsl */ `
precision highp float;
varying float vBlur;
varying float vAlpha;
varying float vMix;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float disc = smoothstep(1.0, 1.0 - mix(0.3, 1.0, vBlur), d);
  float rim = smoothstep(0.55, 0.88, d) * smoothstep(1.0, 0.9, d) * (1.0 - vBlur);
  float a = (disc * mix(0.26, 0.07, vBlur) + rim * 0.3) * vAlpha;
  vec3 col = mix(vec3(0.42, 0.62, 1.0), vec3(0.18, 0.902, 0.839), step(0.6, vMix));
  gl_FragColor = vec4(col, a);
}
`;

export const UV_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/** The tiled finish wall with its black target, at the end of the lane. */
export const WALL_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uOpacity;
varying vec2 vUv;
void main() {
  vec2 g = vUv * vec2(60.0, 34.0);
  vec2 f = abs(fract(g) - 0.5);
  float grout = smoothstep(0.44, 0.5, max(f.x, f.y));
  vec2 c = (vUv - 0.5) * vec2(60.0, 34.0);
  float target = max(step(abs(c.x), 0.6) * step(abs(c.y + 1.0), 6.0), step(abs(c.y - 5.0), 0.6) * step(abs(c.x), 3.5));
  vec3 col = vec3(0.10, 0.24, 0.56) * (0.5 + grout * 0.6);
  col = mix(col, vec3(0.004, 0.01, 0.03), target * 0.9);
  float fade = smoothstep(1.0, 0.25, length((vUv - 0.5) * vec2(1.7, 2.0)));
  gl_FragColor = vec4(col, uOpacity * fade);
}
`;

/** The pool in the Product section: lanes, bottom lines, caustics, markers and the swimmer's wake. */
export const POOL_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uSwim;
uniform vec2 uSize;   // pool length, width
uniform float uLane;  // swimmer's lane centre, in pool units across
varying vec2 vUv;
${NOISE}

float band(float x, float c, float w) {
  return smoothstep(w, w * 0.6, abs(x - c));
}

void main() {
  float t = uTime;
  vec2 P = vec2(vUv.x * uSize.x, (1.0 - vUv.y) * uSize.y);
  float laneW = uSize.y / 8.0;

  // swimmer
  vec2 S = vec2(0.8 + uSwim * (uSize.x - 1.6), uLane);
  vec2 d = P - S;
  float behind = step(d.x, 0.0);
  float wake = sin((abs(d.y) * 6.0 + d.x * 1.6) * 3.0 - t * 7.0) * exp(d.x * 0.45) * exp(-abs(d.y) * 1.3) * behind;

  // the surface bends everything seen through it
  vec2 wob = vec2(
    sin(P.y * 2.3 + t * 1.1) + sin(P.x * 1.7 - t * 0.9),
    sin(P.x * 2.1 + t * 1.3) + sin(P.y * 1.9 - t)
  ) * 0.035 + wake * 0.05;
  vec2 B = P + wob;

  vec3 col = mix(vec3(0.035, 0.15, 0.40), vec3(0.085, 0.32, 0.68), 0.25 + 0.5 * vUv.y);

  // caustics flowing down each lane
  float laneIdx = floor(B.y / laneW);
  vec2 q = B * 0.85;
  q.x -= t * (0.22 + 0.07 * sin(laneIdx * 1.7));
  float ph = t * 0.314159;
  float c = pow(max(1.0 - abs(surf(q, ph)), 0.0), 5.0) * 0.7
          + pow(max(1.0 - abs(surf(q * 1.9 + vec2(3.1, 1.7), ph + 1.3)), 0.0), 6.0) * 0.5;
  c *= 0.55 + 0.6 * fbm(q * 0.5);
  col += vec3(0.30, 0.55, 1.0) * c * 0.2 + vec3(0.18, 0.902, 0.839) * c * c * 0.1;

  // black lane lines on the bottom, with T ends
  float lf = fract(B.y / laneW) * laneW - laneW * 0.5;
  float inside = step(1.5, B.x) * step(B.x, uSize.x - 1.5);
  float line = smoothstep(0.12, 0.08, abs(lf)) * inside;
  line = max(line, smoothstep(0.36, 0.3, abs(lf)) * (band(B.x, 1.5, 0.12) + band(B.x, uSize.x - 1.5, 0.12)));
  col = mix(col, vec3(0.008, 0.016, 0.04), line * 0.86);

  // four markers across the pool; each brightens once the swimmer has passed it
  for (int i = 0; i < 4; i++) {
    float m = (float(i) * 0.25 + 0.125);
    float passed = step(m, uSwim);
    col += vec3(0.18, 0.902, 0.839) * band(B.x, m * uSize.x, 0.07) * mix(0.14, 0.7, passed);
  }

  // glowing aqua streak and wake
  float trail = exp(-d.y * d.y * 16.0) * exp(d.x * 0.5) * behind;
  float head = exp(-dot(d, d) * 5.0);
  col += vec3(0.18, 0.902, 0.839) * (trail * 0.9 + head * 1.3);
  col += vec3(0.5, 0.8, 1.0) * max(wake, 0.0) * 0.22;

  // walls darken the water at the edges
  vec2 e = min(vUv, 1.0 - vUv) * uSize;
  col *= 0.72 + 0.28 * smoothstep(0.0, 1.2, min(e.x, e.y));

  gl_FragColor = vec4(col, 1.0);
}
`;

export const WORLD_VERTEX = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

/** Pool floor under the camera while it glides: tiles and black lane lines. */
export const FLOOR_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uOpacity;
varying vec3 vWorld;
void main() {
  float lf = abs(fract(vWorld.x / 5.0 + 0.5) - 0.5) * 5.0;
  float line = smoothstep(0.5, 0.4, lf);
  vec2 f = abs(fract(vWorld.xz * 0.5) - 0.5);
  float grout = smoothstep(0.45, 0.5, max(f.x, f.y));
  float d = length(vWorld - cameraPosition);
  float fade = smoothstep(44.0, 6.0, d);
  vec3 col = mix(vec3(0.14, 0.32, 0.72), vec3(0.004, 0.01, 0.03), line);
  float a = (line * 0.7 + grout * 0.1 * smoothstep(22.0, 5.0, d) + 0.04) * fade * uOpacity;
  gl_FragColor = vec4(col, a);
}
`;
