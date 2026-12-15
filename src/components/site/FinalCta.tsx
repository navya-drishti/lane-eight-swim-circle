import { ArrowRight } from "lucide-react";

import { Reveal } from "./shared";

export function FinalCta() {
  return (
    <section id="demo" className="relative overflow-hidden px-5 pt-32 pb-24 sm:px-8 sm:pt-44">
      {/* Dim the water behind a deep navy wash so the CTA reads clearly */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-background/78" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklab,var(--electric)_16%,transparent),transparent_75%)]"
      />

      <Reveal className="relative mx-auto max-w-4xl text-center">
        <p className="font-mono text-[11px] tracking-[0.24em] text-aqua uppercase">Get started</p>
        <h2 className="mt-6 font-display text-[clamp(2.5rem,6vw,5rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-foreground">
          Your swimming journey.
          <br />
          All in one place.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Bring your club's training, tracking, video and meets into one connected record — for swimmers, coaches,
          parents and organisers.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#top"
            className="group inline-flex h-13 items-center gap-2.5 rounded-2xl bg-primary px-7 text-[15px] font-medium text-primary-foreground shadow-glow transition-colors hover:bg-primary-glow"
          >
            Request a demo
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
          <a
            href="#top"
            className="inline-flex h-13 items-center rounded-2xl border border-foreground/20 px-7 text-[15px] font-medium text-foreground transition-colors hover:border-aqua/60 hover:text-aqua"
          >
            Join a club
          </a>
          <a
            href="#top"
            className="inline-flex h-13 items-center rounded-2xl border border-foreground/20 px-7 text-[15px] font-medium text-foreground transition-colors hover:border-aqua/60 hover:text-aqua"
          >
            Get started
          </a>
        </div>
      </Reveal>

      <footer className="relative mx-auto mt-24 max-w-7xl border-t border-foreground/10 px-0 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-display font-bold text-xl tracking-[-0.04em] text-foreground">
            Lane<span className="text-pb">8</span>.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-6">
            {["Product", "Who it's for", "Journey", "FAQ"].map((label) => (
              <a
                key={label}
                href="#top"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>
          <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            Every swim has a story.
          </p>
        </div>
      </footer>
    </section>
  );
}
