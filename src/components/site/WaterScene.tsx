import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { field } from "./field-state";
import {
  BUBBLE_FRAGMENT,
  BUBBLE_VERTEX,
  CAUSTICS_FRAGMENT,
  FLOOR_FRAGMENT,
  FULLSCREEN_VERTEX,
  SHEET_FRAGMENT,
  SHEET_VERTEX,
  UV_VERTEX,
  WALL_FRAGMENT,
  WORLD_VERTEX,
} from "./scene-shaders";
import { usePageVisible } from "./use-webgl-mode";

const FOV = 50;
const FLOOR_Y = -12;
const WALL_Z = -66;
// bubbles live in a box that follows the camera and wraps around it
const BOX = { x: 10, y: 7, z: 12 };
const RIPPLES = 6;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const wrap = (v: number, half: number) => ((((v + half) % (2 * half)) + 2 * half) % (2 * half)) - half;

function Scene({ mobile }: { mobile: boolean }) {
  const sheetCols = mobile ? 50 : 100;
  const sheetRows = mobile ? 30 : 60;
  const bubbleCount = mobile ? 300 : 800;

  const s = useMemo(() => {
    const transparent = { transparent: true, depthTest: false, depthWrite: false };

    const caustics = new THREE.ShaderMaterial({
      uniforms: {
        uRes: { value: new THREE.Vector2(1, 1) },
        uDpr: { value: 1 },
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uDrift: { value: new THREE.Vector2() },
        uRipples: { value: Array.from({ length: RIPPLES }, () => new THREE.Vector4(0, 0, -100, 0)) },
      },
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader: CAUSTICS_FRAGMENT,
      depthTest: false,
      depthWrite: false,
    });

    // surface sheet
    const n = sheetCols * sheetRows;
    const sheetPos = new Float32Array(n * 3);
    const sheetSeed = new Float32Array(n);
    for (let r = 0; r < sheetRows; r++) {
      for (let c = 0; c < sheetCols; c++) {
        const i = r * sheetCols + c;
        sheetPos[i * 3] = (c / (sheetCols - 1) - 0.5) * 44 + (Math.random() - 0.5) * 0.3;
        sheetPos[i * 3 + 1] = 0;
        sheetPos[i * 3 + 2] = 2 - (r / (sheetRows - 1)) * 38 + (Math.random() - 0.5) * 0.3;
        sheetSeed[i] = Math.random();
      }
    }
    const sheetGeo = new THREE.BufferGeometry();
    sheetGeo.setAttribute("position", new THREE.BufferAttribute(sheetPos, 3));
    sheetGeo.setAttribute("aSeed", new THREE.BufferAttribute(sheetSeed, 1));
    const sheet = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSink: { value: 0 },
        uDpr: { value: 1 },
        uAspect: { value: 1 },
        uPointer: { value: new THREE.Vector2() },
        uPointerActive: { value: 0 },
      },
      vertexShader: SHEET_VERTEX,
      fragmentShader: SHEET_FRAGMENT,
      blending: THREE.AdditiveBlending,
      ...transparent,
    });

    // bubbles
    const bubblePos = new Float32Array(bubbleCount * 3);
    const bubbleSize = new Float32Array(bubbleCount);
    const bubbleSeed = new Float32Array(bubbleCount);
    const bubbleSpeed = new Float32Array(bubbleCount);
    for (let i = 0; i < bubbleCount; i++) {
      bubblePos[i * 3] = (Math.random() * 2 - 1) * BOX.x;
      bubblePos[i * 3 + 1] = -1.6 + (Math.random() * 2 - 1) * BOX.y;
      bubblePos[i * 3 + 2] = -5 + (Math.random() * 2 - 1) * BOX.z;
      bubbleSize[i] = 0.5 + Math.random() ** 3 * 2.2;
      bubbleSeed[i] = Math.random();
      bubbleSpeed[i] = 0.12 + Math.random() * 0.4;
    }
    const bubbleGeo = new THREE.BufferGeometry();
    const bubbleAttr = new THREE.BufferAttribute(bubblePos, 3);
    bubbleAttr.setUsage(THREE.DynamicDrawUsage);
    bubbleGeo.setAttribute("position", bubbleAttr);
    bubbleGeo.setAttribute("aSize", new THREE.BufferAttribute(bubbleSize, 1));
    bubbleGeo.setAttribute("aSeed", new THREE.BufferAttribute(bubbleSeed, 1));
    const bubbles = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uDpr: { value: 1 } },
      vertexShader: BUBBLE_VERTEX,
      fragmentShader: BUBBLE_FRAGMENT,
      blending: THREE.AdditiveBlending,
      ...transparent,
    });

    const floor = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0 } },
      vertexShader: WORLD_VERTEX,
      fragmentShader: FLOOR_FRAGMENT,
      ...transparent,
    });
    const wall = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0 } },
      vertexShader: UV_VERTEX,
      fragmentShader: WALL_FRAGMENT,
      ...transparent,
    });

    return { caustics, sheet, sheetGeo, bubbles, bubbleGeo, bubbleAttr, bubbleSpeed, floor, wall };
  }, [sheetCols, sheetRows, bubbleCount]);

  useEffect(
    () => () => {
      s.caustics.dispose();
      s.sheet.dispose();
      s.sheetGeo.dispose();
      s.bubbles.dispose();
      s.bubbleGeo.dispose();
      s.floor.dispose();
      s.wall.dispose();
    },
    [s],
  );

  const eased = useRef(field.progress);
  const ripple = useRef({ index: 0, at: 0, seen: -1e9 });
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const cam = state.camera as THREE.PerspectiveCamera;
    const dpr = state.gl.getPixelRatio();
    const { width, height } = state.size;
    const aspect = width / Math.max(1, height);

    // ease scroll and pointer
    eased.current += (field.progress - eased.current) * (1 - Math.exp(-dt * 4));
    const k = 1 - Math.exp(-dt * 5);
    field.sx += (field.px - field.sx) * k;
    field.sy += (field.py - field.sy) * k;
    field.pointerActive += ((field.pointerIn ? 1 : 0) - field.pointerActive) * (1 - Math.exp(-dt * 3));
    const p = eased.current;

    // the camera's journey: under the surface, down, along a lane, up to the finish wall
    const sink = smooth(0, 0.22, p);
    const rise = smooth(0.8, 1, p);
    cam.position.set(
      field.sx * 0.5,
      -1.6 - 7.4 * smooth(0, 0.25, p) + 5 * rise + field.sy * 0.25,
      6 - 60 * smooth(0.1, 1, p),
    );
    cam.rotation.set(
      0.2 * (1 - sink) - 0.04 * smooth(0.25, 0.5, p) + 0.1 * rise + field.sy * 0.02,
      -field.sx * 0.03,
      0,
    );
    cam.updateMatrixWorld();

    // caustics
    const cu = s.caustics.uniforms;
    (cu["uRes"]!.value as THREE.Vector2).set(width * dpr, height * dpr);
    cu["uDpr"]!.value = dpr;
    cu["uTime"]!.value = t;
    cu["uProgress"]!.value = p;
    (cu["uDrift"]!.value as THREE.Vector2).set(cam.position.x * 0.12, -cam.position.z * 0.14);
    const rp = ripple.current;
    if (field.pointerAt !== rp.seen && t - rp.at > 0.16) {
      rp.seen = field.pointerAt;
      rp.at = t;
      const arr = cu["uRipples"]!.value as THREE.Vector4[];
      arr[rp.index]?.set(((field.px + 1) / 2) * width, ((field.py + 1) / 2) * height, t, 0.7);
      rp.index = (rp.index + 1) % RIPPLES;
    }

    // surface sheet
    const su = s.sheet.uniforms;
    su["uTime"]!.value = t;
    su["uSink"]!.value = sink;
    su["uDpr"]!.value = dpr;
    su["uAspect"]!.value = aspect;
    (su["uPointer"]!.value as THREE.Vector2).set(field.sx, field.sy);
    su["uPointerActive"]!.value = field.pointerActive;

    s.floor.uniforms["uOpacity"]!.value = smooth(0.1, 0.3, p) * (1 - 0.5 * rise);
    s.wall.uniforms["uOpacity"]!.value = smooth(0.7, 0.96, p) * 0.75;

    // bubbles: rise, faster near the cursor, wrapping around the camera
    const pos = s.bubbleAttr.array as Float32Array;
    const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const cx = cam.position.x;
    const cy = cam.position.y;
    const cz = cam.position.z - 11;
    const inv = cam.matrixWorldInverse;
    const active = field.pointerActive;
    for (let i = 0; i < s.bubbleSpeed.length; i++) {
      const j = i * 3;
      let x = pos[j] ?? 0;
      let y = pos[j + 1] ?? 0;
      let z = pos[j + 2] ?? 0;
      let boost = 0;
      if (active > 0.02) {
        tmp.set(x, y, z).applyMatrix4(inv);
        if (tmp.z < -0.5) {
          const dx = (tmp.x / (-tmp.z * tanH * aspect) - field.sx) * aspect;
          const dy = tmp.y / (-tmp.z * tanH) - field.sy;
          boost = 5 * Math.exp(-(dx * dx + dy * dy) / 0.08) * active;
        }
      }
      y += (s.bubbleSpeed[i] ?? 0.2) * (1 + boost) * dt;
      x = cx + wrap(x - cx, BOX.x);
      y = cy + wrap(y - cy, BOX.y);
      z = cz + wrap(z - cz, BOX.z);
      if (y > -0.3) y -= BOX.y * 2; // bubbles pop at the surface
      pos[j] = x;
      pos[j + 1] = y;
      pos[j + 2] = z;
    }
    s.bubbleAttr.needsUpdate = true;
    const bu = s.bubbles.uniforms;
    bu["uTime"]!.value = t;
    bu["uDpr"]!.value = dpr;
  });

  return (
    <>
      <mesh frustumCulled={false} renderOrder={-10} material={s.caustics}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      <mesh position={[0, FLOOR_Y, -30]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={0} material={s.floor}>
        <planeGeometry args={[90, 170]} />
      </mesh>
      <mesh position={[0, -5, WALL_Z]} renderOrder={1} material={s.wall}>
        <planeGeometry args={[60, 34]} />
      </mesh>
      <points frustumCulled={false} renderOrder={2} geometry={s.bubbleGeo} material={s.bubbles} />
      <points frustumCulled={false} renderOrder={3} geometry={s.sheetGeo} material={s.sheet} />
    </>
  );
}

/** The single fixed 3D water world behind the site. */
export function WaterScene({ mobile }: { mobile: boolean }) {
  const visible = usePageVisible();
  return (
    <Canvas
      className="absolute! inset-0"
      dpr={[1, 1.5]}
      frameloop={visible ? "always" : "never"}
      camera={{ fov: FOV, near: 0.1, far: 140, position: [0, -1.6, 6] }}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
    >
      <Scene mobile={mobile} />
    </Canvas>
  );
}
