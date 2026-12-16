import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import {
  Activity,
  CalendarDays,
  Dumbbell,
  Home,
  Ruler,
  Trophy,
  Video,
  type LucideIcon,
} from "lucide-react";
import { useEffect, type ReactNode } from "react";

import { Logo } from "./Logo";

const NAV: { label: string; icon: LucideIcon; active?: boolean }[] = [
  { label: "Home", icon: Home, active: true },
  { label: "Training Plan", icon: CalendarDays },
  { label: "Performance", icon: Activity },
  { label: "Measurements", icon: Ruler },
  { label: "Videos", icon: Video },
  { label: "Competitions", icon: Trophy },
  { label: "Workout Library", icon: Dumbbell },
];

// Sample season: 50m freestyle times, ending on the personal best.
const TIMES = [29.62, 29.41, 29.48, 29.12, 28.95, 28.78, 28.41];
const MONTHS = ["SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR"];
const CHART = { w: 420, h: 132, padX: 10, top: 14, bottom: 118 };
const chartPoints = TIMES.map((time, i) => ({
  x: CHART.padX + (i * (CHART.w - CHART.padX * 2 - 34)) / (TIMES.length - 1),
  // a faster time sits higher, so improvement reads as a rising line
  y: CHART.bottom - ((29.8 - time) / (29.8 - 28.2)) * (CHART.bottom - CHART.top),
}));
const linePath = chartPoints.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
const lastPoint = chartPoints[chartPoints.length - 1] ?? { x: 0, y: 0 };

const SESSIONS = [true, true, true, false, true, true, true];
const SET = [
  ["400", "Warm-up, choice"],
  ["8 × 100", "Free @ 1:30, hold 1:08"],
  ["6 × 50", "Kick, descend 1–3"],
  ["200", "Easy, long strokes"],
];

function Label({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[9px] tracking-[0.14em] text-ink/50 uppercase sm:text-[10px]">
      {children}
    </span>
  );
}

function Chip({
  children,
  className,
  delay,
  still,
}: {
  children: ReactNode;
  className: string;
  delay: number;
  still: boolean;
}) {
  return (
    <motion.div
      className={`absolute z-20 ${className}`}
      style={{ translateZ: 70 }}
      {...(still
        ? {}
        : {
            animate: { y: [0, -12, 0], x: [0, 5, 0] },
            transition: { duration: 6 + delay, delay, repeat: Infinity, ease: "easeInOut" as const },
          })}
    >
      <div className="flex items-center gap-2.5 rounded-full border border-foreground/15 bg-midnight/90 px-4 py-2.5 text-[13px] whitespace-nowrap text-foreground shadow-glow">
        {children}
      </div>
    </motion.div>
  );
}

export function DashboardMockup() {
  const reduce = useReducedMotion() ?? false;
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-16, 6]), { stiffness: 90, damping: 16 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [10, -4]), { stiffness: 90, damping: 16 });

  useEffect(() => {
    if (reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    const leave = () => {
      mx.set(0);
      my.set(0);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [mx, my, reduce]);

  return (
    <div className="relative" style={{ perspective: 1600 }}>
      <motion.div className="relative" style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
        {/* The product window — cream and ink live only in here */}
        <div
          role="img"
          aria-label="Lane8 dashboard preview showing a swimmer's home screen with a new 50 metre freestyle personal best of 28.41"
          className="overflow-hidden rounded-[24px] bg-cream text-ink shadow-mockup ring-1 ring-foreground/20"
        >
          <div aria-hidden className="grid grid-cols-[auto_minmax(0,1fr)]">
            <aside className="flex flex-col gap-1 border-r border-ink/10 p-2.5 sm:w-[168px] sm:p-4">
              <div className="mb-3 px-1.5 text-lg sm:mb-5 sm:px-2 sm:text-xl">
                <Logo className="hidden sm:inline" />
                <span className="font-display font-bold text-pb sm:hidden">8</span>
              </div>
              {NAV.map(({ label, icon: Icon, active }) => (
                <div
                  key={label}
                  className={`flex items-center gap-2.5 rounded-[10px] px-2 py-2 text-[12px] font-medium ${
                    active ? "bg-ink text-cream" : "text-ink/65"
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" strokeWidth={1.75} />
                  <span className="hidden sm:inline">{label}</span>
                </div>
              ))}
              <div className="mt-auto hidden pt-6 sm:block">
                <Label>Riverside SC · Sample data</Label>
                <p className="text-[11px] text-ink/60">Senior squad</p>
              </div>
            </aside>

            <div className="min-w-0 p-3.5 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Label>Week 14 · Taper</Label>
                  <p className="truncate font-display text-lg font-semibold tracking-tight sm:text-[22px]">
                    Good morning, Meera
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-ink/10 px-2.5 py-1">
                  <span className="size-1.5 rounded-full bg-aqua ring-2 ring-aqua/30" />
                  <span className="font-mono text-[9px] tracking-[0.14em] text-ink/60">LIVE</span>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-3 gap-2 sm:mt-4 sm:gap-2.5">
                <div className="rounded-[14px] bg-ink p-2.5 text-cream sm:p-3.5">
                  <span className="font-mono text-[9px] tracking-[0.14em] text-cream/55 uppercase sm:text-[10px]">
                    50 Free · PB
                  </span>
                  <p className="mt-1.5 font-display text-xl font-semibold tracking-tight text-pb sm:text-[28px] sm:leading-8">
                    28.41
                  </p>
                  <p className="font-mono text-[9px] text-cream/60 sm:text-[10px]">−0.37 s</p>
                </div>
                <div className="rounded-[14px] border border-ink/10 p-2.5 sm:p-3.5">
                  <Label>Week volume</Label>
                  <p className="mt-1.5 font-display text-xl font-semibold tracking-tight sm:text-[28px] sm:leading-8">
                    18.4<span className="ml-1 text-xs font-medium text-ink/50">km</span>
                  </p>
                  <p className="font-mono text-[9px] text-ink/50 sm:text-[10px]">of 21.0 planned</p>
                </div>
                <div className="rounded-[14px] border border-ink/10 p-2.5 sm:p-3.5">
                  <Label>Sessions</Label>
                  <p className="mt-1.5 font-display text-xl font-semibold tracking-tight sm:text-[28px] sm:leading-8">
                    6<span className="text-ink/35">/7</span>
                  </p>
                  <div className="mt-1 flex gap-[3px]">
                    {SESSIONS.map((done, i) => (
                      <span key={i} className={`h-1 flex-1 rounded-full ${done ? "bg-primary" : "bg-ink/15"}`} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-2 rounded-[14px] border border-ink/10 p-3 sm:mt-2.5 sm:p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-[12px] font-semibold sm:text-[13px]">50m Freestyle · season trend</p>
                  <Label>Long course</Label>
                </div>
                <svg viewBox={`0 0 ${CHART.w} ${CHART.h + 16}`} className="mt-2 w-full" fill="none">
                  <defs>
                    <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="var(--electric)" stopOpacity="0.22" />
                      <stop offset="1" stopColor="var(--electric)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {/* eight lane lines as the chart grid */}
                  {Array.from({ length: 8 }, (_, i) => (
                    <line
                      key={i}
                      x1="0"
                      x2={CHART.w}
                      y1={CHART.top + (i * (CHART.bottom - CHART.top)) / 7}
                      y2={CHART.top + (i * (CHART.bottom - CHART.top)) / 7}
                      stroke="var(--ink)"
                      strokeOpacity="0.09"
                    />
                  ))}
                  <path
                    d={`${linePath.join(" ")} L${lastPoint.x.toFixed(1)} ${CHART.bottom} L${CHART.padX} ${CHART.bottom} Z`}
                    fill="url(#trend-fill)"
                  />
                  <path
                    d={linePath.join(" ")}
                    stroke="var(--electric)"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {chartPoints.slice(0, -1).map((p, i) => (
                    <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="var(--cream)" stroke="var(--electric)" strokeWidth="1.5" />
                  ))}
                  <circle cx={lastPoint.x} cy={lastPoint.y} r="9" fill="var(--pb)" fillOpacity="0.18" />
                  <circle cx={lastPoint.x} cy={lastPoint.y} r="4" fill="var(--pb)" />
                  <text
                    x={lastPoint.x + 9}
                    y={lastPoint.y + 3.5}
                    fill="var(--pb)"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="var(--font-mono)"
                  >
                    PB
                  </text>
                  {MONTHS.map((month, i) => (
                    <text
                      key={month}
                      x={chartPoints[i]?.x ?? 0}
                      y={CHART.h + 12}
                      textAnchor="middle"
                      fill="var(--ink)"
                      fillOpacity="0.45"
                      fontSize="8.5"
                      fontFamily="var(--font-mono)"
                    >
                      {month}
                    </text>
                  ))}
                </svg>
              </div>

              <div className="mt-2 hidden grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-2.5 sm:mt-2.5 sm:grid">
                <div className="rounded-[14px] border border-ink/10 p-4">
                  <Label>Today · Threshold set</Label>
                  <ul className="mt-2 space-y-1.5">
                    {SET.map(([reps, detail]) => (
                      <li key={reps} className="flex items-baseline gap-3 text-[11.5px]">
                        <span className="w-14 shrink-0 font-mono font-medium">{reps}</span>
                        <span className="truncate text-ink/60">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col rounded-[14px] border border-ink/10 p-4">
                  <Label>Next meet · 14 Mar</Label>
                  <p className="mt-2 font-display text-[15px] leading-tight font-semibold tracking-tight">
                    Harbour City Open
                  </p>
                  <p className="mt-auto pt-3 font-mono text-[10.5px] text-ink/60">100 FREE · HEAT 3 · LANE 4</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Chip className="-top-5 left-4 sm:-top-7 sm:-left-8" delay={0} still={reduce}>
          <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">New PB</span>
          <span className="font-mono font-medium text-pb">28.41</span>
        </Chip>
        <Chip className="right-2 -bottom-5 sm:right-10 sm:-bottom-6" delay={1.4} still={reduce}>
          <span className="size-1.5 rounded-full bg-aqua shadow-[0_0_10px_var(--aqua)]" />
          Coach feedback added
        </Chip>
        <Chip className="hidden sm:block sm:bottom-24 sm:-left-10" delay={0.7} still={reduce}>
          <span className="font-mono text-[12px] tracking-[0.06em]">Heat 3 · Lane 4</span>
        </Chip>
      </motion.div>
    </div>
  );
}
