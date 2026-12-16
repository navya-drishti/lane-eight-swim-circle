import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { field } from "./field-state";
import { POOL_FRAGMENT, UV_VERTEX } from "./scene-shaders";
import { usePageVisible } from "./use-webgl-mode";

const LENGTH = 25;
const WIDTH = 12;
const LANE = WIDTH / 8;
const ROPES = 7;
const PER_ROPE = 72;
const FOV = 35;
const TILT = THREE.MathUtils.degToRad(35); // camera angle away from straight down
const FLOATS = ["#e8412c", "#eef2ff", "#2f6bff"] as const;

function Pool() {
  const water = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uSwim: { value: 0 },
          uSize: { value: new THREE.Vector2(LENGTH, WIDTH) },
          uLane: { value: 3.5 * LANE },
        },
        vertexShader: UV_VERTEX,
        fragmentShader: POOL_FRAGMENT,
      }),
    [],
  );
  useEffect(() => () => water.dispose(), [water]);

  const floats = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const swim = useRef(field.pool);

  useEffect(() => {
    const mesh = floats.current;
    if (!mesh) return;
    const colour = new THREE.Color();
    for (let i = 0; i < ROPES * PER_ROPE; i++) {
      colour.set(FLOATS[Math.floor((i % PER_ROPE) / 2) % 3] ?? FLOATS[0]);
      mesh.setColorAt(i, colour);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    swim.current += (field.pool - swim.current) * (1 - Math.exp(-dt * 6));
    water.uniforms["uTime"]!.value = t;
    water.uniforms["uSwim"]!.value = swim.current;

    // camera: angled top-down view, pulled back until the whole pool fits, slight mouse parallax
    const aspect = state.size.width / Math.max(1, state.size.height);
    const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist = Math.max(17, (LENGTH / 2 + 1.2) / (tanH * aspect) + 3.5);
    state.camera.position.set(field.sx * 1.4, dist * Math.cos(TILT) + field.sy * 0.6, dist * Math.sin(TILT) - field.sy * 0.8);
    state.camera.lookAt(0, 0, 0.4);

    const mesh = floats.current;
    if (!mesh) return;
    for (let r = 0; r < ROPES; r++) {
      for (let i = 0; i < PER_ROPE; i++) {
        const x = -LENGTH / 2 + ((i + 0.5) * LENGTH) / PER_ROPE;
        dummy.position.set(x, 0.06 + Math.sin(t * 1.6 + x * 0.9 + r * 1.3) * 0.045, -WIDTH / 2 + (r + 1) * LANE);
        dummy.scale.set(1, 0.8, 0.8);
        dummy.updateMatrix();
        mesh.setMatrixAt(r * PER_ROPE + i, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      {/* pool edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]}>
        <planeGeometry args={[LENGTH + 0.9, WIDTH + 0.9]} />
        <meshBasicMaterial color="#1a2c5c" toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={water}>
        <planeGeometry args={[LENGTH, WIDTH]} />
      </mesh>
      <instancedMesh ref={floats} args={[undefined, undefined, ROPES * PER_ROPE]} frustumCulled={false}>
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </>
  );
}

/** An eight-lane pool seen from above at an angle; the swimmer follows `field.pool`. */
export function PoolScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const pageVisible = usePageVisible();
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? true));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={pageVisible && onScreen ? "always" : "never"}
        camera={{ fov: FOV, near: 0.1, far: 200 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Pool />
      </Canvas>
    </div>
  );
}
