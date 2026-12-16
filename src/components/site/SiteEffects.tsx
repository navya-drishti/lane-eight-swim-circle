import { useEffect, useRef } from "react";

type Spark = { x: number; y: number; vx: number; vy: number; life: number; size: number };

/**
 * Page-wide finishing touches: the lane-style scroll progress bar, the cursor ring,
 * magnetic buttons (`data-magnetic`) and the aqua particle trail over cards (`data-tilt`, `data-burst`).
 * The pointer effects run only with a mouse and without reduced motion.
 */
export function SiteEffects() {
  const ring = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = ring.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!fine || reduce || !el || !cv || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const aqua = getComputedStyle(document.documentElement).getPropertyValue("--aqua").trim() || "cyan";
    const resize = () => {
      cv.width = Math.floor(window.innerWidth * dpr);
      cv.height = Math.floor(window.innerHeight * dpr);
    };
    resize();

    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;
    let scale = 1;
    let targetScale = 1;
    let shown = false;
    let lastSpark = 0;
    let magnet: HTMLElement | null = null;
    const sparks: Spark[] = [];

    const release = () => {
      if (magnet) magnet.style.translate = "";
      magnet = null;
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!shown) {
        shown = true;
        rx = x;
        ry = y;
        el.style.opacity = "1";
      }
      const target = e.target instanceof Element ? e.target : null;
      targetScale = target?.closest("a, button, input, summary, [role='tab'], [role='slider']") ? 1.9 : 1;

      const m = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (m !== magnet) release();
      if (m) {
        magnet = m;
        const r = m.getBoundingClientRect();
        m.style.translate = `${((x - (r.left + r.width / 2)) * 0.22).toFixed(1)}px ${((y - (r.top + r.height / 2)) * 0.3).toFixed(1)}px`;
      }

      if (target?.closest("[data-tilt], [data-burst]") && e.timeStamp - lastSpark > 22) {
        lastSpark = e.timeStamp;
        for (let i = 0; i < 2; i++) {
          sparks.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 90,
            vy: (Math.random() - 0.8) * 90,
            life: 1,
            size: 1 + Math.random() * 2,
          });
        }
        if (sparks.length > 160) sparks.splice(0, sparks.length - 160);
      }
    };
    const leave = () => {
      shown = false;
      el.style.opacity = "0";
      release();
    };

    let raf = 0;
    let last = performance.now();
    let dirty = false;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      rx += (x - rx) * (1 - Math.exp(-dt * 16));
      ry += (y - ry) * (1 - Math.exp(-dt * 16));
      scale += (targetScale - scale) * (1 - Math.exp(-dt * 12));
      el.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;

      if (sparks.length === 0 && !dirty) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      dirty = sparks.length > 0;
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = aqua;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        if (!s) continue;
        s.life -= dt * 1.5;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy -= 40 * dt; // drift upward like bubbles
        ctx.globalAlpha = s.life * 0.8;
        ctx.beginPath();
        ctx.arc(s.x * dpr, s.y * dpr, s.size * dpr * (0.4 + s.life * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("resize", resize);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      release();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("resize", resize);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <>
      <div data-scroll-lane aria-hidden className="scroll-lane">
        <span className="scroll-lane-fill" />
        <span className="scroll-lane-dot" />
      </div>
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-[65] h-full w-full" />
      <div ref={ring} aria-hidden className="cursor-ring" />
    </>
  );
}
