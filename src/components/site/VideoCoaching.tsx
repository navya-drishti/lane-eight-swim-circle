import { AnimatePresence, motion } from "framer-motion";
import { Play, Target } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Logo } from "./Logo";
import { Reveal, SectionHeader } from "./shared";

type Annotation = {
  at: number; // seconds
  note: string;
  goal: string;
};

const CLIP = {
  title: "Maya L. · 100 Free · race-pace turn work",
  length: 96,
  poster:
    "https://images.pexels.com/photos/9030298/pexels-photo-9030298.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  annotations: [
    { at: 12, note: "Hands enter a little wide — reach past the shoulder instead.", goal: "Goal: early high-elbow catch" },
    { at: 34, note: "Head lifts on the breath. One goggle stays in the water.", goal: "Goal: still head off the wall" },
    { at: 61, note: "Strong into the wall, but the turn is flat. Tighten the tuck.", goal: "Goal: faster freestyle turn" },
    { at: 83, note: "Great finish — long stroke all the way to the pad. Keep this.", goal: "Goal: sub-28 · 50 Free" },
  ] satisfies Annotation[],
};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** A mock video player: timestamped coach notes jump the playhead and reveal the linked goal. */
export function VideoCoaching() {
  const [t, setT] = useState(8);
  const [playing, setPlaying] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const raf = useRef(0);
  const last = useRef(0);

  const active = CLIP.annotations.find((a, i) => {
    const next = CLIP.annotations[i + 1];
    return t >= a.at && (!next || t < next.at);
  });

  useEffect(() => {
    if (!playing) return;
    last.current = performance.now();
    const step = (now: number) => {
      const dt = (now - last.current) / 1000;
      last.current = now;
      setT((prev) => Math.min(CLIP.length, prev + dt));
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [playing]);

  return (
    <section id="coaching" className="relative px-5 pt-32 pb-32 sm:px-8 sm:pt-44">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          index="03"
          label="Video coaching"
          title="See the swim. Fix the swim."
          lead="Coaches mark the exact moment that matters. The note lands on the swimmer's timeline, tied to the session, the swimmer and the goal it supports."
        />

        <Reveal className="mt-14 sm:mt-20">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            {/* Player */}
            <div className="overflow-hidden rounded-[24px] border border-foreground/10 bg-midnight/60">
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={CLIP.poster}
                  alt="Underwater clip of a swimmer mid-stroke, used for coach video feedback"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-linear-to-t from-background/85 via-background/10 to-background/30" />

                <button
                  type="button"
                  aria-label={playing ? "Pause" : "Play"}
                  onClick={() => setPlaying((v) => !v)}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <span className="flex size-16 items-center justify-center rounded-full border border-aqua/50 bg-background/60 backdrop-blur-md transition-colors hover:border-aqua">
                    {playing ? (
                      <span className="flex gap-1.5" aria-hidden>
                        <span className="h-5 w-1.5 rounded-full bg-aqua" />
                        <span className="h-5 w-1.5 rounded-full bg-aqua" />
                      </span>
                    ) : (
                      <Play className="size-6 translate-x-0.5 fill-aqua text-aqua" aria-hidden />
                    )}
                  </span>
                </button>

                {/* Current annotation overlay */}
                <AnimatePresence>
                  {active && !dismissed && (
                    <motion.div
                      key={active.note}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3 }}
                      className="absolute right-4 bottom-16 left-4 sm:right-6 sm:bottom-20 sm:left-auto sm:max-w-sm"
                    >
                      <div className="rounded-[18px] border border-foreground/15 bg-background/80 p-4 backdrop-blur-md">
                        <p className="flex items-center gap-2 font-mono text-[9px] tracking-[0.18em] text-aqua uppercase">
                          <Logo className="text-sm" /> Coach note · {fmt(active.at)}
                        </p>
                        <p className="mt-2 text-[13px] leading-snug font-medium sm:text-sm">{active.note}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Timeline */}
                <div className="absolute inset-x-0 bottom-0 px-4 pb-4 sm:px-6 sm:pb-5">
                  <div className="relative h-1.5 rounded-full bg-foreground/20">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-aqua"
                      style={{ width: `${(t / CLIP.length) * 100}%` }}
                    />
                    {CLIP.annotations.map((a) => (
                      <button
                        key={a.at}
                        type="button"
                        aria-label={`Jump to coach note at ${fmt(a.at)}`}
                        onClick={() => {
                          setT(a.at);
                          setPlaying(false);
                          setDismissed(false);
                        }}
                        className={cn(
                          "absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-colors",
                          active === a
                            ? "border-aqua bg-aqua"
                            : "border-aqua/60 bg-background hover:border-aqua hover:bg-aqua/30",
                        )}
                        style={{ left: `${(a.at / CLIP.length) * 100}%` }}
                      />
                    ))}
                    <div
                      className="absolute top-1/2 h-3.5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream"
                      style={{ left: `${(t / CLIP.length) * 100}%` }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground">
                    <span>{fmt(t)}</span>
                    <span>{fmt(CLIP.length)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 px-5 py-4">
                <p className="text-[13px] text-muted-foreground sm:text-sm">{CLIP.title}</p>
                <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-aqua uppercase">
                  <Target className="size-3.5" aria-hidden />
                  {active?.goal ?? "Linked to: session, swimmer, coach feedback"}
                </p>
              </div>
            </div>

            {/* Notes list */}
            <div className="flex flex-col rounded-[24px] border border-foreground/10 bg-midnight/40 p-5 sm:p-6">
              <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                Coach annotations
              </p>
              <ul className="mt-4 flex flex-1 flex-col gap-2.5">
                {CLIP.annotations.map((a) => (
                  <li key={a.at}>
                    <button
                      type="button"
                      onClick={() => {
                        setT(a.at);
                        setPlaying(false);
                        setDismissed(false);
                      }}
                      className={cn(
                        "w-full rounded-[14px] border p-3.5 text-left transition-colors",
                        active === a
                          ? "border-aqua/50 bg-primary/10"
                          : "border-foreground/10 hover:border-foreground/25",
                      )}
                    >
                      <span className="font-mono text-[10px] text-aqua">{fmt(a.at)}</span>
                      <p className="mt-1 text-[13px] leading-snug">{a.note}</p>
                      <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
                        <Target className="size-3" aria-hidden />
                        {a.goal}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-foreground/10 pt-4 font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                Linked to: session, swimmer, coach feedback
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
