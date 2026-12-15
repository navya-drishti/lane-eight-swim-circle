import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { LaneLines } from "./LaneLines";
import { Logo } from "./Logo";
import { MockLabel } from "./MockShell";
import { SectionHeader, Reveal } from "./shared";

type Scattered = {
  id: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  rz: number;
  z: number;
  source: string;
  body: ReactNode;
};

const line = "h-1.5 rounded-full bg-foreground/12";

const CARDS: Scattered[] = [
  {
    id: "chat",
    x: 15,
    y: 27,
    rx: 8,
    ry: 18,
    rz: -7,
    z: 40,
    source: "Group chat",
    body: (
      <>
        <p className="text-[12px] font-medium text-foreground/85">Squad parents · 213 unread</p>
        <p className="mt-1.5 text-[11px] text-muted-foreground">“Is Saturday still 6am?? Scroll up…”</p>
      </>
    ),
  },
  {
    id: "sheet",
    x: 41,
    y: 19,
    rx: -6,
    ry: -12,
    rz: 5,
    z: -60,
    source: "Spreadsheet",
    body: (
      <>
        <p className="font-mono text-[10.5px] text-foreground/75">times_FINAL_v7.xlsx</p>
        <div className="mt-2 grid grid-cols-4 gap-px overflow-hidden rounded-sm bg-foreground/15">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="h-3 bg-midnight" />
          ))}
        </div>
      </>
    ),
  },
  {
    id: "paper",
    x: 66,
    y: 29,
    rx: 10,
    ry: -20,
    rz: 9,
    z: 10,
    source: "Paper attendance sheet",
    body: (
      <ul className="space-y-1.5">
        {[true, true, false, true].map((tick, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className={cn(line, "flex-1")} />
            <span className="w-3 font-mono text-[10px] text-foreground/60">{tick ? "✓" : "–"}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "note",
    x: 21,
    y: 73,
    rx: -10,
    ry: 14,
    rz: 6,
    z: -30,
    source: "Stopwatch note",
    body: (
      <p className="font-display text-[15px] leading-snug text-foreground/80 italic">
        1:04.2 ?<br />
        <span className="text-muted-foreground line-through">1:02.4</span> — which race?
      </p>
    ),
  },
  {
    id: "email",
    x: 47,
    y: 79,
    rx: 6,
    ry: -8,
    rz: -5,
    z: 60,
    source: "Email thread",
    body: (
      <>
        <p className="truncate text-[12px] font-medium text-foreground/85">RE: RE: FW: Gala entries</p>
        <p className="mt-1.5 text-[11px] text-muted-foreground">14 replies · 3 attachments</p>
      </>
    ),
  },
  {
    id: "video",
    x: 71,
    y: 72,
    rx: -8,
    ry: -16,
    rz: -9,
    z: -10,
    source: "Separate video app",
    body: (
      <>
        <div className="flex h-12 items-center justify-center rounded-md bg-background/70 font-mono text-[10px] text-muted-foreground">
          IMG_4471.mov
        </div>
        <p className="mt-1.5 text-[11px] text-muted-foreground">No notes · no swimmer</p>
      </>
    ),
  },
];

function ScatterCard({ card, i, progress }: { card: Scattered; i: number; progress: MotionValue<number> }) {
  const left = useTransform(progress, [0, 1], [`${card.x}%`, "50%"]);
  const top = useTransform(progress, [0, 1], [`${card.y}%`, "50%"]);
  const rotateX = useTransform(progress, [0, 1], [card.rx, 0]);
  const rotateY = useTransform(progress, [0, 1], [card.ry, 0]);
  const rotateZ = useTransform(progress, [0, 1], [card.rz, 0]);
  const z = useTransform(progress, [0, 1], [card.z, 0]);
  const scale = useTransform(progress, [0, 0.8, 1], [1, 0.72, 0.4]);
  const opacity = useTransform(progress, [0, 0.55, 0.92], [1, 0.85, 0]);

  return (
    <motion.div
      className="absolute w-[136px] sm:w-[196px]"
      style={{ left, top, x: "-50%", y: "-50%", rotateX, rotateY, rotateZ, z, scale, opacity }}
    >
      <motion.div
        animate={{ y: [0, -12, 0], rotate: [0, i % 2 ? -2 : 2, 0] }}
        transition={{ duration: 5.5 + i * 0.7, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
        className="rounded-2xl border border-foreground/12 bg-midnight/95 p-3.5 shadow-[0_24px_50px_-24px_oklch(0_0_0/80%)] sm:p-4"
      >
        <p className="mb-2.5 font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">{card.source}</p>
        {card.body}
      </motion.div>
    </motion.div>
  );
}

const NODES = [
  { k: "Session", v: "Tue · Threshold", d: "3,200 m · 8 × 100 @ 1:30" },
  { k: "Feedback", v: "Coach Dara", d: "“Hold the head still off the wall.”" },
  { k: "Video", v: "Turn · 0:27", d: "Clip linked to Turn speed goal" },
  { k: "Race result", v: "58.90", d: "100 Free · Heat 3 · Lane 4", pb: true },
];

// divider travels between these positions (% of the stage width)
const RIGHT = 88;
const TRAVEL = 76;

export function BeforeAfter() {
  const stage = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const target = useMotionValue(0);
  const progress = useSpring(target, { stiffness: 110, damping: 22 });
  const [pct, setPct] = useState(0);
  useMotionValueEvent(target, "change", (v) => setPct(Math.round(v * 100)));

  const dividerLeft = useTransform(target, (v) => `${RIGHT - v * TRAVEL}%`);
  const recordOpacity = useTransform(progress, [0.5, 0.9], [0, 1]);
  const recordScale = useTransform(progress, [0.5, 1], [0.9, 1]);
  const link = useTransform(progress, [0.78, 1], [0, 1]);
  const beforeLabel = useTransform(progress, [0, 0.6], [1, 0.35]);
  const afterLabel = useTransform(progress, [0.3, 0.9], [0.35, 1]);

  const pointerPct = (clientX: number) => {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return RIGHT;
    return ((clientX - rect.left) / rect.width) * 100;
  };
  const setFromPointer = (clientX: number) => {
    target.set(Math.min(1, Math.max(0, (RIGHT - pointerPct(clientX)) / TRAVEL)));
  };

  return (
    <section className="relative border-y border-foreground/10 bg-midnight px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          index="02"
          label="Why Lane8"
          title="From scattered information to one connected journey."
          lead="A swimmer's season usually lives in six places that never talk to each other. Pull them together and see what one record looks like."
        />

        <Reveal className="mt-14 sm:mt-20">
          <div className="mb-5 flex gap-2 md:hidden" role="group" aria-label="Before or after">
            {[
              { label: "Before", v: 0 },
              { label: "After · Lane8", v: 1 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                aria-pressed={(pct > 50) === (opt.v === 1)}
                onClick={() => target.set(opt.v)}
                className={cn(
                  "h-11 flex-1 rounded-2xl border font-mono text-[11px] tracking-[0.16em] uppercase transition-colors",
                  (pct > 50) === (opt.v === 1)
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-foreground/15 text-muted-foreground",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div
            ref={stage}
            className="relative h-[540px] touch-pan-y overflow-hidden rounded-[24px] border border-foreground/10 bg-background/70 select-none sm:h-[580px]"
            style={{ perspective: 1200 }}
            onPointerMove={(e) => {
              if (dragging.current) return setFromPointer(e.clientX);
              // hovering the Before side lets the cards drift apart again
              if (e.pointerType === "mouse" && target.get() > 0.02 && pointerPct(e.clientX) < RIGHT - target.get() * TRAVEL - 4) {
                target.set(0);
              }
            }}
          >
            <LaneLines className="opacity-40" />

            <motion.p
              style={{ opacity: beforeLabel }}
              className="absolute top-5 left-6 font-mono text-[10px] tracking-[0.22em] text-muted-foreground uppercase"
            >
              Before · scattered
            </motion.p>
            <motion.p
              style={{ opacity: afterLabel }}
              className="absolute top-5 right-6 font-mono text-[10px] tracking-[0.22em] text-aqua uppercase"
            >
              After · connected
            </motion.p>

            <div aria-hidden className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
              {CARDS.map((card, i) => (
                <ScatterCard key={card.id} card={card} i={i} progress={progress} />
              ))}
            </div>
            <p className="sr-only">
              Before: a buried group chat, a spreadsheet, a paper attendance sheet, a handwritten stopwatch note, an
              email thread and a separate video app.
            </p>

            {/* After: one Lane8 swimmer record */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 sm:p-10">
              <motion.div
                style={{ opacity: recordOpacity, scale: recordScale, "--link": link } as never}
                className="w-full max-w-[720px] rounded-[24px] bg-cream p-5 text-ink shadow-mockup ring-1 ring-foreground/20 sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <MockLabel>Lane8 swimmer record</MockLabel>
                    <p className="font-display text-xl font-semibold tracking-tight sm:text-2xl">Maya Lindqvist</p>
                  </div>
                  <Logo className="text-lg" />
                </div>
                <ol className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4 sm:gap-x-6">
                  {NODES.map((node, i) => (
                    <li key={node.k} className="relative rounded-[14px] border border-ink/10 bg-cream p-3 sm:p-3.5">
                      {i > 0 && (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute top-1/2 right-full h-0.5 w-5 origin-left bg-aqua shadow-[0_0_12px_2px_var(--aqua)] sm:w-6",
                            i === 2 && "max-sm:hidden",
                          )}
                          style={{ transform: "scaleX(var(--link))" }}
                        />
                      )}
                      <span className="flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-aqua shadow-[0_0_8px_var(--aqua)]" />
                        <MockLabel>{node.k}</MockLabel>
                      </span>
                      <p
                        className={cn(
                          "mt-2 font-display text-[15px] leading-tight font-semibold tracking-tight sm:text-[17px]",
                          node.pb && "text-pb",
                        )}
                      >
                        {node.v}
                        {node.pb && <span className="ml-1.5 font-mono text-[9px] tracking-[0.14em]">PB</span>}
                      </p>
                      <p className="mt-1 text-[10.5px] leading-snug text-ink/60 sm:text-[11.5px]">{node.d}</p>
                    </li>
                  ))}
                </ol>
              </motion.div>
            </div>

            {/* Divider */}
            <motion.div className="absolute inset-y-0 hidden w-px bg-aqua/60 md:block" style={{ left: dividerLeft }}>
              <button
                type="button"
                role="slider"
                aria-label="Pull the scattered tools into one Lane8 record"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pct}
                aria-valuetext={pct > 50 ? "After: connected" : "Before: scattered"}
                onPointerDown={(e) => {
                  dragging.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerUp={() => {
                  dragging.current = false;
                }}
                onPointerCancel={() => {
                  dragging.current = false;
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft") target.set(Math.min(1, target.get() + 0.1));
                  if (e.key === "ArrowRight") target.set(Math.max(0, target.get() - 0.1));
                }}
                className="absolute top-1/2 left-1/2 flex h-16 w-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center gap-1 rounded-full border border-aqua/60 bg-background shadow-[0_0_30px_-4px_var(--aqua)] outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span className="h-5 w-px bg-aqua" />
                <span className="h-5 w-px bg-aqua" />
              </button>
            </motion.div>
          </div>
          <p className="mt-5 hidden font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase md:block">
            Drag the divider left to connect · hover the Before side to scatter again
          </p>
        </Reveal>
      </div>
    </section>
  );
}
