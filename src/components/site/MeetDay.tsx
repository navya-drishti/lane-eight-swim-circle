import { AnimatePresence, motion } from "framer-motion";
import { Check, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

import { Logo } from "./Logo";
import { PreviewTag, Reveal, SectionHeader } from "./shared";

type Swimmer = {
  id: string;
  name: string;
  squad: string;
  event: string;
};

const SWIMMERS: Swimmer[] = [
  { id: "maya", name: "Maya Lindqvist", squad: "Senior squad", event: "200m Freestyle" },
  { id: "jonas", name: "Jonas Petrov", squad: "Senior squad", event: "100m Butterfly" },
  { id: "iris", name: "Iris Karlsson", squad: "Junior squad", event: "50m Backstroke" },
];

const STEPS = [
  { label: "Warm-up", detail: "06:40 · Long-course pool open" },
  { label: "Heat 3 Lane 4", detail: "09:15 · 200m Free · Heat 3 of 6" },
  { label: "Final", detail: "15:30 · 200m Free · A final" },
  { label: "Result", detail: "2:11.84 · Personal best" },
];

const NOTIFICATION = { title: "New personal best", body: "200m free · 2:11.84" };

/** Meet-day simulator: pick a swimmer, the day plays out and a phone gets the PB notification. */
export function MeetDay() {
  const [swimmer, setSwimmer] = useState<Swimmer>(SWIMMERS[0]!);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(-1); // -1 idle, then 0..STEPS.length-1, then STEPS.length = notification

  const select = (s: Swimmer) => {
    setSwimmer(s);
    setRunning(false);
    setStep(-1);
  };

  useEffect(() => {
    if (step < 0 || step >= STEPS.length) return;
    const id = setTimeout(() => setStep((s) => (s ?? -1) + 1), 1100);
    return () => clearTimeout(id);
  }, [step]);

  const done = step >= STEPS.length;

  return (
    <section id="meet" className="relative px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          index="04"
          label="Meet day"
          title="Every race, from warm-up to the final touch."
          lead="Follow one swimmer through a meet. Each moment lands in the same record the coach, the swimmer and the family already use."
        />

        <Reveal className="mt-14 sm:mt-20">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              Choose a swimmer
            </span>
            <PreviewTag />
          </div>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            {/* Timeline */}
            <div className="rounded-[24px] border border-foreground/10 bg-midnight/45 p-6 sm:p-8">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{swimmer.name}</p>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                    {swimmer.squad} · {swimmer.event}
                  </p>
                </div>
                {!running && !done && (
                  <button
                    type="button"
                    onClick={() => setRunning(true)}
                    className="inline-flex h-11 items-center rounded-[14px] bg-primary px-5 text-sm font-medium text-primary-foreground shadow-glow transition-colors hover:bg-primary-glow"
                  >
                    Run the day
                  </button>
                )}
                {running && !done && (
                  <p className="font-mono text-[10px] tracking-[0.18em] text-aqua uppercase">Meet in progress…</p>
                )}
                {done && (
                  <button
                    type="button"
                    onClick={() => select(swimmer)}
                    className="h-11 rounded-[14px] border border-foreground/20 px-5 text-sm text-muted-foreground transition-colors hover:border-aqua/50 hover:text-aqua"
                  >
                    Replay
                  </button>
                )}
              </div>

              <ol className="mt-8 space-y-0">
                {STEPS.map((s, i) => {
                  const reached = step >= i;
                  const active = step === i;
                  return (
                    <li key={s.label} className="relative flex gap-4 pb-8 last:pb-0">
                      {i < STEPS.length - 1 && (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute top-7 left-[11px] h-full w-px transition-colors duration-700",
                            reached ? "bg-aqua/50" : "bg-foreground/10",
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                          reached
                            ? "border-aqua bg-aqua text-background"
                            : "border-foreground/25 bg-background text-transparent",
                          active && "shadow-[0_0_16px_var(--aqua)]",
                        )}
                      >
                        {reached ? <Check className="size-3.5" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-foreground/30" />}
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <p
                          className={cn(
                            "font-display text-lg leading-tight font-semibold tracking-tight transition-colors duration-500 sm:text-xl",
                            reached ? "text-foreground" : "text-muted-foreground/50",
                          )}
                        >
                          {s.label}
                        </p>
                        <AnimatePresence>
                          {active && (
                            <motion.p
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="mt-1 font-mono text-[10.5px] text-aqua"
                            >
                              {s.detail}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Swimmer selector */}
              <div className="mt-8 flex flex-wrap gap-2 border-t border-foreground/10 pt-6">
                {SWIMMERS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={s.id === swimmer.id}
                    onClick={() => select(s)}
                    className={cn(
                      "h-11 rounded-[14px] border px-4 text-sm font-medium transition-colors",
                      s.id === swimmer.id
                        ? "border-primary bg-primary/15 text-foreground"
                        : "border-foreground/15 text-muted-foreground hover:border-foreground/30",
                    )}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Phone mockup */}
            <div className="flex items-start justify-center rounded-[24px] border border-foreground/10 bg-midnight/45 p-8 sm:p-10">
              <div className="w-full max-w-[260px] rounded-[36px] border border-foreground/25 bg-background p-3 shadow-mockup">
                <div className="rounded-[26px] border border-foreground/10 bg-midnight/70 p-4">
                  <div className="flex items-center justify-between px-1">
                    <Logo className="text-sm" />
                    <span className="font-mono text-[9px] text-muted-foreground">15:31</span>
                  </div>
                  <AnimatePresence mode="wait">
                    {done ? (
                      <motion.div
                        key="notification"
                        initial={{ opacity: 0, y: 24, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 220, damping: 20 }}
                        className="mt-4 rounded-[18px] border border-aqua/40 bg-primary/15 p-3.5"
                      >
                        <p className="flex items-center gap-2 text-[13px] font-semibold">
                          <Trophy className="size-4 text-aqua" aria-hidden />
                          {NOTIFICATION.title}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-aqua">{NOTIFICATION.body}</p>
                        <p className="mt-2 text-[11px] text-muted-foreground">
                          {swimmer.name} · {swimmer.event}
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="waiting"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="mt-6 mb-8 text-center"
                      >
                        <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                          {running || step >= 0 ? "Meet day in progress" : "Waiting for meet day"}
                        </p>
                        <p className="mt-2 text-[12px] text-muted-foreground/70">
                          {running || step >= 0 ? "Updates arrive here as they happen." : "Press “Run the day” to follow along."}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
