import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Database, HeartHandshake, Lock } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

import { Reveal, SectionHeader } from "./shared";

const TRUST = [
  {
    icon: Lock,
    title: "Privacy",
    text: "Swimmer records are visible to the swimmer, their family and their coaches — never the public. Minors' data is handled with extra care, and nothing is sold or used for advertising.",
  },
  {
    icon: Database,
    title: "Data ownership",
    text: "Your club's data belongs to your club. Export everything at any time, in open formats, and take it with you if you leave. No lock-in, no hostage records.",
  },
  {
    icon: HeartHandshake,
    title: "Built with coaches",
    text: "Lane8 is designed poolside with practising coaches and clubs. Every workflow — sessions, feedback, meets — starts from how swimming actually works, not from a spreadsheet template.",
  },
];

const QUOTES = [
  { quote: "For the first time, everything about our squad's season lives in one place. I stopped chasing spreadsheets.", who: "Head coach", label: "Sample" },
  { quote: "My daughter's times, her goals and her coach's notes — I can actually follow the journey now.", who: "Swimming parent", label: "Sample" },
  { quote: "We ran a 200-swimmer meet from the same records the coaches train with. Entries took an afternoon.", who: "Club administrator", label: "Sample" },
];

/** Trust: three plain-language commitments plus a testimonial slider. */
export function Trust() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((v) => (v + 1) % QUOTES.length), 7000);
    return () => clearInterval(id);
  }, [paused]);

  const q = QUOTES[i]!;

  return (
    <section className="relative px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          index="05"
          label="Why you can trust it"
          title="Private by default. Yours for good."
          lead="A swimming platform holds years of someone's progress. Ours is built so clubs stay in control and swimmers stay safe."
        />

        <div className="mt-14 grid gap-5 sm:mt-20 lg:grid-cols-3">
          {TRUST.map((t) => (
            <article
              key={t.title}
              className="flex min-h-[220px] flex-col rounded-[24px] border border-foreground/10 bg-midnight/45 p-7"
            >
              <span className="flex size-11 items-center justify-center rounded-[14px] border border-aqua/30 bg-primary/10">
                <t.icon className="size-5 text-aqua" strokeWidth={1.75} aria-hidden />
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.03em]">{t.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{t.text}</p>
            </article>
          ))}
        </div>

        <Reveal className="mt-14 sm:mt-20">
          <figure
            className="rounded-[24px] border border-foreground/10 bg-midnight/45 px-7 py-10 sm:px-14 sm:py-14"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <blockquote className="min-h-[120px] sm:min-h-[100px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                >
                  <p className="mx-auto max-w-3xl text-center font-display text-xl leading-snug font-medium tracking-[-0.02em] sm:text-2xl">
                    “{q.quote}”
                  </p>
                  <figcaption className="mt-5 flex items-center justify-center gap-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                    {q.who}
                    <span className="rounded-full border border-aqua/40 px-2 py-0.5 text-[9px] text-aqua">
                      {q.label}
                    </span>
                  </figcaption>
                </motion.div>
              </AnimatePresence>
            </blockquote>

            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                aria-label="Previous quote"
                onClick={() => setI((v) => (v + QUOTES.length - 1) % QUOTES.length)}
                className="flex size-10 items-center justify-center rounded-full border border-foreground/15 text-muted-foreground transition-colors hover:border-aqua/50 hover:text-aqua"
              >
                <ChevronLeft className="size-4" />
              </button>
              <div className="flex gap-2">
                {QUOTES.map((_, n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`Quote ${n + 1}`}
                    onClick={() => setI(n)}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      n === i ? "w-6 bg-aqua" : "w-1.5 bg-foreground/25 hover:bg-foreground/40",
                    )}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next quote"
                onClick={() => setI((v) => (v + 1) % QUOTES.length)}
                className="flex size-10 items-center justify-center rounded-full border border-foreground/15 text-muted-foreground transition-colors hover:border-aqua/50 hover:text-aqua"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
