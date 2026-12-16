import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { field } from "./field-state";
import { Reveal, RevealHeading, Tilt } from "./shared";
import { useWebGLMode } from "./use-webgl-mode";

const PoolScene = lazy(() => import("./PoolScene").then((m) => ({ default: m.PoolScene })));

const PARTS = [
  {
    title: "Train",
    text: "Plans and sets from the coach, on every swimmer's phone before warm-up.",
    data: "8 × 100 @ 1:30",
  },
  {
    title: "Track",
    text: "Splits, stroke counts and attendance, logged as they happen on poolside.",
    data: "28.41 · 50 FREE",
  },
  {
    title: "Improve",
    text: "Video and coach feedback tied to the exact length that needs the work.",
    data: "3 notes · 2 clips",
  },
  {
    title: "Compete",
    text: "Entries, heats and lanes for the whole club, with every PB on record.",
    data: "Heat 3 · Lane 4",
  },
];

// where along the pool each of the four markers sits
const MARKS = [0.125, 0.375, 0.625, 0.875];
const EIGHT = [0, 1, 2, 3, 4, 5, 6, 7];

/** Flat pool for reduced motion or no WebGL: same lanes, ropes and swimmer, no 3D. */
function PoolStatic() {
  return (
    <div className="pool-static">
      {EIGHT.map((i) => (
        <span key={i} className="absolute inset-x-[5%] h-[3px] bg-background/80" style={{ top: `${(i + 0.5) * 12.5}%` }} />
      ))}
      {EIGHT.slice(1).map((i) => (
        <span key={i} className="pool-rope" style={{ top: `${i * 12.5}%` }} />
      ))}
      <span className="pool-swimmer" />
    </div>
  );
}

export function ProductSection() {
  const pool = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(0);
  const mode = useWebGLMode();

  // the swimmer travels the pool as it scrolls through the viewport; cards light as markers are passed
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = pool.current;
    if (!el) return;
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 80%",
      end: "bottom 30%",
      onUpdate: (self) => {
        field.pool = self.progress;
        el.style.setProperty("--pool", self.progress.toFixed(4));
        setLit(MARKS.filter((m) => self.progress >= m).length);
      },
    });
    return () => trigger.kill();
  }, []);

  return (
    <section id="product" className="section-pad relative px-5 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <p className="font-mono text-[11px] tracking-[0.24em] text-aqua uppercase">01 — Product</p>
        </Reveal>
        <RevealHeading
          text="From the first length to the final heat."
          className="mt-5 max-w-3xl font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-foreground"
        />

        <div
          ref={pool}
          role="img"
          aria-label="An eight-lane swimming pool. A swimmer travels down lane four from the start wall to the finish wall as you scroll."
          className="relative mt-6 h-[280px] sm:h-[400px] lg:h-[460px]"
        >
          {mode.ready &&
            (mode.webgl ? (
              <Suspense fallback={null}>
                <PoolScene />
              </Suspense>
            ) : (
              <PoolStatic />
            ))}
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PARTS.map((part, i) => {
            const on = lit > i;
            return (
              <Reveal key={part.title} delay={i * 0.08} className="h-full">
                <Tilt className="h-full rounded-[24px]">
                  <article
                    data-lit={on}
                    className={cn(
                      "flex h-full min-h-[240px] flex-col rounded-[24px] border bg-background/55 p-7 backdrop-blur-lg transition-[border-color,box-shadow] duration-700 lg:min-h-[280px]",
                      on ? "border-aqua/60 shadow-[0_0_44px_-14px_var(--aqua)]" : "border-foreground/10",
                    )}
                  >
                    <span
                      className={cn(
                        "flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] transition-colors duration-700",
                        on ? "text-aqua" : "text-muted-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "size-1.5 rounded-full transition-all duration-700",
                          on ? "bg-aqua shadow-[0_0_10px_var(--aqua)]" : "bg-foreground/25",
                        )}
                      />
                      0{i + 1}
                    </span>
                    <h3 className="mt-auto font-display text-4xl font-semibold tracking-[-0.035em] text-foreground">
                      {part.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{part.text}</p>
                    <p className="mt-6 border-t border-foreground/10 pt-4 font-mono text-[11px] tracking-[0.14em] text-aqua uppercase">
                      {part.data}
                    </p>
                  </article>
                </Tilt>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
