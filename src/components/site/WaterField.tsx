import { useEffect, useRef } from "react";

import { WATER_FRAGMENT, WATER_VERTEX } from "./water-shader";

const MAX_RIPPLES = 8;
const RIPPLE_STRENGTH = 1.6;
const RIPPLE_MIN_INTERVAL = 90; // ms between spawned rings

type Ripple = { x: number; y: number; t0: number; strength: number };

/**
 * Full-bleed animated pool-water caustics, drawn with a plain WebGL fragment shader.
 * Renders nothing if the context is lost — the backdrop falls back to the CSS gradient.
 */
export function WaterField({ onReady }: { onReady: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, WATER_VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, WATER_FRAGMENT);
    if (!vs || !fs) return;
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    // Full-screen triangle
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uDepth = gl.getUniformLocation(program, "uDepth");
    const uRipples = gl.getUniformLocation(program, "uRipples");
    const uRippleCount = gl.getUniformLocation(program, "uRippleCount");

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let running = true;
    let visible = true;
    let raf = 0;
    let depth = 0;
    const ripples: Ripple[] = [];
    const rippleData = new Float32Array(MAX_RIPPLES * 4);

    const resize = () => {
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uResolution, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      const last = ripples[ripples.length - 1];
      if (last && now - (last.t0 * 1000) < RIPPLE_MIN_INTERVAL) return;
      const x = e.clientX * dpr;
      const y = (window.innerHeight - e.clientY) * dpr; // gl_FragCoord origin is bottom-left
      const spawn = Math.max(1, RIPPLE_STRENGTH * (0.6 + Math.random() * 0.4));
      ripples.push({ x, y, t0: now / 1000, strength: spawn });
      if (ripples.length > MAX_RIPPLES) ripples.shift();
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    observer.observe(canvas);

    const onVisibility = () => {
      running = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVisibility);

    const start = performance.now();
    let lastT = -1;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!running || !visible) return;
      const t = (now - start) / 1000;
      if (t === lastT) return;
      lastT = t;

      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const target = Math.min(1, window.scrollY / scrollable) * 1.2;
      depth += (target - depth) * 0.06;
      gl.uniform1f(uDepth, depth);
      for (let i = 0; i < MAX_RIPPLES; i++) {
        const r = ripples[i];
        if (!r || t - r.t0 > 6 || r.strength <= 0) {
          rippleData[i * 4 + 2] = -1000;
          continue;
        }
        rippleData[i * 4] = r.x;
        rippleData[i * 4 + 1] = r.y;
        rippleData[i * 4 + 2] = r.t0;
        rippleData[i * 4 + 3] = r.strength;
      }
      gl.uniform1f(uTime, t);
      gl.uniform1f(uDepth, depth);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform4fv(uRipples, rippleData);
      gl.uniform1f(uRippleCount, MAX_RIPPLES);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(frame);
    onReadyRef.current();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
