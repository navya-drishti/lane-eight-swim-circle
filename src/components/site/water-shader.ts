export const WATER_VERTEX = /* glsl */ `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export const WATER_FRAGMENT = /* glsl */ `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform float uDepth;        // 0 = surface, 1 = deep (scroll-driven)
uniform vec4 uRipples[8];    // xy = position (px), z = birth time, w = strength
uniform float uRippleCount;

// Value noise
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
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(19.7, 7.3);
    a *= 0.5;
  }
  return v;
}

// Height of the animated water surface (2 crossing wave trains, slow: full cycle ~25s)
float surfaceHeight(vec2 p, float t) {
  float h = 0.0;
  h += sin(p.x * 1.1 + t * 0.5 + sin(p.y * 0.9 + t * 0.22) * 1.6) * 0.5;
  h += sin(p.y * 1.4 - t * 0.38 + sin(p.x * 0.7 - t * 0.3) * 1.4) * 0.5;
  h += sin((p.x + p.y) * 0.8 + t * 0.55) * 0.3;
  return h / 1.3;
}

// Pointer ripples: expanding rings with fading strength
float rippleHeight(vec2 p, float t) {
  float h = 0.0;
  for (int i = 0; i < 8; i++) {
    if (float(i) >= uRippleCount) break;
    vec4 r = uRipples[i];
    float age = t - r.z;
    if (age < 0.0 || r.w <= 0.0) continue;
    float speed = 340.0;
    float radius = age * speed;
    float d = length(p - r.xy);
    float ring = d - radius;
    float wavefront = exp(-ring * ring / (2.0 * 34.0 * 34.0));
    float decay = r.w * exp(-age * 0.9);
    h += sin(ring * 0.22) * wavefront * decay;
  }
  return h;
}

vec3 causticColour(vec2 uv, float t, float depth, float ripple) {
  // deep navy base -> electric blue, darkening with depth
  vec3 navy = vec3(0.024, 0.051, 0.122);      // #060D1F
  vec3 electric = vec3(0.184, 0.42, 1.0);     // #2F6BFF
  vec3 aqua = vec3(0.18, 0.902, 0.839);       // #2EE6D6
  vec3 white = vec3(1.0);

  vec3 col = mix(navy, electric, 0.22 + 0.18 * uv.y);
  col = mix(col, navy, depth * 0.72);

  // water height, distorted slightly by ripples so rings bend the light network
  vec2 p = uv * 7.0;
  float w1 = surfaceHeight(p, t) + ripple * 0.9;
  float w2 = surfaceHeight(p * 1.9 + vec2(3.1, 1.7), t * 1.08) + ripple * 1.4;

  // caustics: sharp bright ridges where wave crests focus — smoothstep of the height field
  float c1 = pow(max(1.0 - abs(w1), 0.0), 5.0);
  float c2 = pow(max(1.0 - abs(w2), 0.0), 6.0);
  float caustic = c1 * 0.75 + c2 * 0.6;
  caustic = pow(caustic, 1.35);

  // slow fbm shimmer over the whole network
  float shimmer = fbm(p * 0.55 + vec2(t * 0.03, -t * 0.02));
  caustic *= 0.65 + 0.7 * shimmer;

  col += electric * caustic * 0.35;
  col += aqua * pow(caustic, 1.6) * (0.55 - depth * 0.2);
  col += white * pow(caustic, 3.0) * 0.5;

  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float t = uTime;
  float aspect = uResolution.x / uResolution.y;

  // ripple-space coords in pixels so wavefront speed is resolution independent
  vec2 px = gl_FragCoord.xy;
  float ripple = rippleHeight(px, t);

  // slight refraction-style uv wobble from the ripple
  vec2 uvW = uv + vec2(ripple * 0.012, ripple * 0.01);
  uvW.x *= aspect;

  vec3 col = causticColour(uvW, t, uDepth, ripple);

  // vignette so edges sit back
  float vig = smoothstep(1.15, 0.35, length(uv - 0.5) * 1.4);
  col *= 0.75 + 0.35 * vig;

  gl_FragColor = vec4(col, 1.0);
}
`;
