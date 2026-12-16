import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { Fragment, useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Scroll-triggered reveal that fires once. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string | undefined;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Heading that reveals line by line, once: each line rises slightly and sharpens from a blur.
 * Lines are measured after layout; "\n" in the text forces a break.
 */
export function RevealHeading({ text, className }: { text: string; className?: string | undefined }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-w]"));
    const assign = () => {
      let line = -1;
      let top = -1e9;
      for (const word of words) {
        if (Math.abs(word.offsetTop - top) > 4) {
          line++;
          top = word.offsetTop;
        }
        word.style.setProperty("--line", String(line));
      }
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        assign();
        el.classList.add("is-in");
        io.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <h2 ref={ref} className={className}>
      {text.split("\n").map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br />}
          {line.split(" ").map((word, i) => (
            <Fragment key={i}>
              <span data-w className="reveal-word">
                {word}
              </span>{" "}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </h2>
  );
}

export function SectionHeader({
  index,
  label,
  title,
  lead,
  className,
  split = false,
}: {
  index: string;
  label: string;
  title: string;
  lead?: string;
  className?: string | undefined;
  /** on wide screens, put the lead beside the title to save height */
  split?: boolean;
}) {
  return (
    <div className={cn(split && "lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end lg:gap-12", className)}>
      <div>
        <Reveal>
          <p className="font-mono text-[11px] tracking-[0.24em] text-aqua uppercase">
            {index} — {label}
          </p>
        </Reveal>
        <RevealHeading
          text={title}
          className="mt-5 max-w-4xl font-display text-[clamp(2.1rem,4.6vw,4rem)] leading-[1] font-semibold tracking-[-0.04em] text-foreground"
        />
      </div>
      {lead && (
        <Reveal delay={0.15}>
          <p className={cn("mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg", split && "lg:mt-0 lg:pb-1")}>
            {lead}
          </p>
        </Reveal>
      )}
    </div>
  );
}

/** Tilts toward the cursor (about 8 degrees) with a soft glare. Still for touch and reduced motion. */
export function Tilt({
  children,
  className,
  max = 8,
}: {
  children: ReactNode;
  className?: string | undefined;
  max?: number;
}) {
  const rotateX = useSpring(0, { stiffness: 160, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 160, damping: 18 });
  const glare = useSpring(0, { stiffness: 160, damping: 22 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const background = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, oklch(1 0 0 / 0.16), transparent 55%)`;
  const still = useRef(true);

  useEffect(() => {
    still.current =
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  return (
    <motion.div
      data-tilt
      className={cn("relative", className)}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={(e) => {
        if (still.current || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        rotateY.set((px - 0.5) * 2 * max);
        rotateX.set((0.5 - py) * 2 * max);
        gx.set(px * 100);
        gy.set(py * 100);
        glare.set(1);
      }}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
        glare.set(0);
      }}
    >
      {children}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ opacity: glare, background }}
      />
    </motion.div>
  );
}

/** Marks features that are not live yet. */
export function PreviewTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-aqua/40 px-2 py-0.5 font-mono text-[9px] tracking-[0.18em] text-aqua uppercase",
        className,
      )}
    >
      Preview
    </span>
  );
}

/** Horizontal segmented bar (never a ring). */
export function Segments({
  total,
  filled,
  className,
  on = "bg-primary",
  off = "bg-ink/12",
}: {
  total: number;
  filled: number;
  className?: string | undefined;
  on?: string;
  off?: string;
}) {
  return (
    <div className={cn("flex gap-[3px]", className)}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < filled ? on : off)} />
      ))}
    </div>
  );
}
