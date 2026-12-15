import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

import { DashboardMockup } from "./DashboardMockup";
import { LaneLines } from "./LaneLines";

const WORDS = ["Train", "Track", "Improve", "Compete"];
const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as React.CSSProperties;

function Marquee() {
  const run = [...WORDS, ...WORDS, ...WORDS];
  return (
    <div className="relative overflow-hidden border-y border-foreground/10 bg-background/40 py-4 backdrop-blur-sm">
      <p className="sr-only">Train. Track. Improve. Compete.</p>
      <div aria-hidden className="marquee-track flex w-max">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {run.map((word, i) => (
              <span
                key={i}
                className="flex items-center font-mono text-xs tracking-[0.32em] text-muted-foreground uppercase sm:text-[13px]"
              >
                <span className="px-7 sm:px-10">{word}</span>
                <span className="text-aqua">·</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Hero({ fieldReady }: { fieldReady: boolean }) {
  return (
    <section id="top" className="relative flex min-h-svh flex-col overflow-x-clip">
      {/* 2D lanes: shown until the 3D field is running, and always on mobile / reduced motion */}
      <LaneLines className={cn("transition-opacity duration-1000", fieldReady ? "opacity-0" : "opacity-100")} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_45%,color-mix(in_oklab,var(--electric)_22%,transparent),transparent_70%)]"
      />

      <div
        data-hero-content
        className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-16 px-5 pt-28 pb-16 sm:px-8 sm:pt-36 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-10 lg:pb-20"
      >
        <div className="min-w-0">
          <p
            className="hero-fade flex items-center gap-3 font-mono text-[11px] tracking-[0.24em] text-muted-foreground uppercase"
            style={delay(0.1)}
          >
            <span className="size-1.5 rounded-full bg-aqua shadow-[0_0_12px_var(--aqua)]" />
            The connected swimming platform
          </p>

          <h1 className="mt-7 font-display text-[clamp(3rem,7.4vw,6.25rem)] leading-[0.94] font-semibold tracking-[-0.045em] text-foreground">
            <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
              <span className="hero-rise" style={delay(0.2)}>
                Every swim
              </span>
            </span>
            <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
              <span className="hero-rise" style={delay(0.34)}>
                has a story.
              </span>
            </span>
          </h1>

          <p
            className="hero-fade mt-6 font-display text-[clamp(1.5rem,2.9vw,2.4rem)] leading-tight font-medium tracking-[-0.03em] text-aqua"
            style={delay(1.05)}
          >
            Make every improvement count.
          </p>

          <p
            className="hero-fade mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg"
            style={delay(1.3)}
          >
            One connected platform for the people behind every swimmer.
          </p>

          <div className="hero-fade mt-10 flex flex-wrap gap-3" style={delay(1.5)}>
            <a
              href="#product"
              className="group inline-flex h-13 items-center gap-2.5 rounded-2xl bg-primary px-7 text-[15px] font-medium text-primary-foreground shadow-glow transition-colors hover:bg-primary-glow"
            >
              Explore Lane8
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#product"
              className="inline-flex h-13 items-center rounded-2xl border border-foreground/20 px-7 text-[15px] font-medium text-foreground transition-colors hover:border-aqua/60 hover:text-aqua"
            >
              See how it works
            </a>
          </div>
        </div>

        <div className="hero-fade min-w-0 lg:-mr-10 xl:-mr-20" style={delay(0.7)}>
          <DashboardMockup />
        </div>
      </div>

      <Marquee />
    </section>
  );
}
