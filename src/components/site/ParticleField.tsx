import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { fieldState } from "./field-state";

const LANES = 8;
const PER_LANE = 900;
const COUNT = LANES * PER_LANE;
const CAM_Z = 10;
const CARD_RADIUS = 24;

// Feel
const PUSH = 48; // cursor repulsion
const SPRING = 9; // pull back to formation
const DAMPING = 4.6;

const smooth = (x: number) => {
  const c = x < 0 ? 0 : x > 1 ? 1 : x;
  return c * c * (3 - 2 * c);
};

const pt = { x: 0, y: 0 };
/** Point at fraction s (0..1) along a rounded rectangle's outline, in screen pixels. */
function outlinePoint(s: number, left: number, top: number, w: number, h: number) {
  const r = Math.min(CARD_RADIUS, w / 2, h / 2);
  const sw = w - 2 * r;
  const sh = h - 2 * r;
  const arc = (Math.PI * r) / 2;
  let d = s * (2 * (sw + sh) + 4 * arc);
  if (d < sw) return void ((pt.x = left + r + d), (pt.y = top));
  d -= sw;
  if (d < arc) {
    const a = -Math.PI / 2 + d / r;
    return void ((pt.x = left + w - r + Math.cos(a) * r), (pt.y = top + r + Math.sin(a) * r));
  }
  d -= arc;
  if (d < sh) return void ((pt.x = left + w), (pt.y = top + r + d));
  d -= sh;
  if (d < arc) {
    const a = d / r;
    return void ((pt.x = left + w - r + Math.cos(a) * r), (pt.y = top + h - r + Math.sin(a) * r));
  }
  d -= arc;
  if (d < sw) return void ((pt.x = left + w - r - d), (pt.y = top + h));
  d -= sw;
  if (d < arc) {
    const a = Math.PI / 2 + d / r;
    return void ((pt.x = left + r + Math.cos(a) * r), (pt.y = top + h - r + Math.sin(a) * r));
  }
  d -= arc;
  if (d < sh) return void ((pt.x = left), (pt.y = top + h - r - d));
  d -= sh;
  const a = Math.PI + d / r;
  pt.x = left + r + Math.cos(a) * r;
  pt.y = top + r + Math.sin(a) * r;
}

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (10.0 / -mv.z);
    vColor = aColor;
    vAlpha = aAlpha;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
  }
`;

function Particles() {
  const sim = useMemo(() => {
    const lane = new Uint8Array(COUNT);
    const u = new Float32Array(COUNT); // position along the lane
    const rnd = new Float32Array(COUNT);
    const jit = new Float32Array(COUNT); // distance from the lane line
    const zj = new Float32Array(COUNT);
    const ambient = new Uint8Array(COUNT); // loose particles between lanes
    const ix = new Float32Array(COUNT);
    const iy = new Float32Array(COUNT);
    const off = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);
    const positions = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const alphas = new Float32Array(COUNT);
    const colors = new Float32Array(COUNT * 3);

    const blue = new THREE.Color("#2F6BFF");
    const glow = new THREE.Color("#8FB4FF");
    const aqua = new THREE.Color("#2EE6D6");
    const c = new THREE.Color();

    for (let i = 0; i < COUNT; i++) {
      lane[i] = i % LANES;
      u[i] = Math.random();
      rnd[i] = Math.random();
      zj[i] = Math.random() - 0.5;
      ix[i] = Math.random();
      iy[i] = Math.random();
      const isAmbient = Math.random() < 0.14;
      ambient[i] = isAmbient ? 1 : 0;
      const g = (Math.random() - 0.5) * 2;
      jit[i] = isAmbient ? g * 3.6 : g * g * g;
      // start scattered so the lanes assemble on load
      off[i * 3] = (Math.random() - 0.5) * 9;
      off[i * 3 + 1] = (Math.random() - 0.5) * 7;
      off[i * 3 + 2] = (Math.random() - 0.5) * 6;

      const pick = Math.random();
      if (pick < 0.16) c.copy(aqua);
      else c.copy(blue).lerp(glow, Math.random());
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      sizes[i] = isAmbient ? 1.4 + Math.random() * 1.6 : 2 + Math.random() * 2.6;
      alphas[i] = isAmbient ? 0.25 + Math.random() * 0.25 : 0.55 + Math.random() * 0.45;
    }

    const geometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("position", posAttr);
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const uniforms = { uPixelRatio: { value: 1 }, uOpacity: { value: 0 } };
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });

    return { lane, u, rnd, jit, zj, ambient, ix, iy, off, vel, positions, posAttr, geometry, material, uniforms };
  }, []);

  const pointer = useRef({ x: 0, y: 0, target: 0, strength: 0 });
  const cards = useRef<HTMLElement[]>([]);
  const rects = useRef(new Float32Array(16));

  useEffect(() => {
    cards.current = Array.from(document.querySelectorAll<HTMLElement>("[data-field-card]")).slice(0, 4);
    const p = pointer.current;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      p.x = e.clientX;
      p.y = e.clientY;
      p.target = 1;
    };
    const leave = () => {
      p.target = 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
    };
  }, []);

  useEffect(
    () => () => {
      sim.geometry.dispose();
      sim.material.dispose();
    },
    [sim],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const vw = state.viewport.width;
    const vh = state.viewport.height;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const { lane, u, rnd, jit, zj, ambient, ix, iy, off, vel, positions } = sim;

    sim.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    sim.uniforms.uOpacity.value += (1 - sim.uniforms.uOpacity.value) * (1 - Math.exp(-2.2 * dt));

    const wave = fieldState.wave;
    const cardEls = cards.current;
    const hasCards = cardEls.length === 4;
    const settle = hasCards ? fieldState.settle : 0;
    const r = rects.current;
    if (settle > 0.001) {
      for (let k = 0; k < 4; k++) {
        const b = cardEls[k]!.getBoundingClientRect();
        r[k * 4] = b.left;
        r[k * 4 + 1] = b.top;
        r[k * 4 + 2] = b.width;
        r[k * 4 + 3] = b.height;
      }
    }

    const p = pointer.current;
    p.strength += (p.target - p.strength) * (1 - Math.exp(-5 * dt));
    const mx = (p.x / W - 0.5) * vw;
    const my = -(p.y / H - 0.5) * vh;
    const R = Math.min(vw, vh) * 0.2;
    const R2 = R * R;
    const push = PUSH * p.strength;
    const damp = Math.exp(-DAMPING * dt);

    for (let i = 0; i < COUNT; i++) {
      const l = lane[i]!;
      const rn = rnd[i]!;
      const j = jit[i]!;
      const z0 = zj[i]!;

      // A: eight pool lanes receding into the distance, particles drifting like swimmers
      let uu = u[i]! + t * 0.006 * (l % 2 === 0 ? 1 : -1) * (0.5 + rn);
      uu -= Math.floor(uu);
      const far = 1 - l / 7;
      let x = (uu - 0.5) * vw * (1.06 + far * 0.56);
      let z = -far * 5 + z0 * 0.4;
      let y = ((3.5 - l) / 3.5) * 0.34 * vh + j * vh * 0.012 + Math.sin(x * 1.3 + t * 0.9 + l) * vh * 0.006;

      // B: a rolling wave
      const pw = smooth(wave * 1.35 - rn * 0.35);
      if (pw > 0) {
        const bx = (u[i]! - 0.5) * vw * 1.25;
        const bz = (l - 3.5) * 0.9 + z0 * 0.3;
        const by =
          -0.02 * vh +
          Math.sin(bx * 0.8 + t * 1.3 + l * 0.55) * vh * 0.085 +
          Math.sin(bx * 0.33 - t * 0.7) * vh * 0.04 -
          (l - 3.5) * vh * 0.03 +
          j * vh * 0.006;
        x += (bx - x) * pw;
        y += (by - y) * pw;
        z += (bz - z) * pw;
      }

      // C: outline the cards of the next section (two lanes per card)
      const ps = smooth(settle * 1.35 - rn * 0.35);
      if (ps > 0) {
        const k = (l >> 1) * 4;
        const left = r[k]!;
        const top = r[k + 1]!;
        const w = r[k + 2]!;
        const h = r[k + 3]!;
        if (ambient[i]) {
          pt.x = left + ix[i]! * w;
          pt.y = top + iy[i]! * h;
        } else {
          outlinePoint((u[i]! + (l & 1) * 0.5) % 1, left, top, w, h);
          pt.x += j * 5;
          pt.y += z0 * 3;
        }
        const cx = (pt.x / W - 0.5) * vw;
        const cy = -(pt.y / H - 0.5) * vh;
        x += (cx - x) * ps;
        y += (cy - y) * ps;
        z += (0 - z) * ps;
      }

      // Cursor repulsion on a spring, so the formation flows back when the cursor leaves
      const o = i * 3;
      let ox = off[o]!;
      let oy = off[o + 1]!;
      let oz = off[o + 2]!;
      let vx = vel[o]!;
      let vy = vel[o + 1]!;
      let vz = vel[o + 2]!;
      if (push > 0.01) {
        const persp = CAM_Z / (CAM_Z - z);
        const dx = (x + ox) * persp - mx;
        const dy = (y + oy) * persp - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) + 1e-4;
          let f = 1 - d / R;
          f = f * f * push * dt;
          vx += (dx / d) * f;
          vy += (dy / d) * f;
          vz += (rn - 0.5) * f * 0.8;
        }
      }
      vx = (vx - ox * SPRING * dt) * damp;
      vy = (vy - oy * SPRING * dt) * damp;
      vz = (vz - oz * SPRING * dt) * damp;
      ox += vx * dt;
      oy += vy * dt;
      oz += vz * dt;
      off[o] = ox;
      off[o + 1] = oy;
      off[o + 2] = oz;
      vel[o] = vx;
      vel[o + 1] = vy;
      vel[o + 2] = vz;

      positions[o] = x + ox;
      positions[o + 1] = y + oy;
      positions[o + 2] = z + oz;
    }
    sim.posAttr.needsUpdate = true;
  });

  return <points geometry={sim.geometry} material={sim.material} frustumCulled={false} />;
}

export default function ParticleField({ onReady }: { onReady: () => void }) {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, 1.75));
  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 0, CAM_Z], fov: 35, near: 0.1, far: 60 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
      onCreated={() => onReady()}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Particles />
    </Canvas>
  );
}
