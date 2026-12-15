import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { cn } from "@/lib/utils";

import { SectionHeader } from "./shared";

type QA = {
  q: string;
  a: string;
  topics: string[];
};

const TOPICS = ["Swimmers", "Coaches", "Parents", "Clubs", "Privacy", "Getting started"] as const;

const QAS: QA[] = [
  {
    q: "Who can see a swimmer's records?",
    a: "A swimmer's records are visible to the swimmer, their connected family, and the coaches of the squads they swim in. Club administrators see aggregate data for running the club. Nobody else — records are never public or shared with third parties.",
    topics: ["Privacy", "Parents"],
  },
  {
    q: "Do we need special hardware at the pool?",
    a: "No. Lane8 works on the phones and tablets your club already carries poolside. Coaches log sessions, splits and feedback on the deck; stopwatches and timing systems keep doing what they do. If your pool later adds electronic timing, results can flow in automatically.",
    topics: ["Coaches", "Clubs", "Getting started"],
  },
  {
    q: "How long does it take to get a club started?",
    a: "Most clubs are fully set up in a week: import your squads from a spreadsheet, invite coaches, and swimmers connect from their phones. We help with the import, and there is no software to install anywhere.",
    topics: ["Clubs", "Getting started"],
  },
  {
    q: "What happens to a swimmer's history if they leave the club?",
    a: "The swimmer keeps their own record. Personal bests, goals and feedback stay with them, and carry over if they join another Lane8 club. The club retains the squad-level history it needs for its own records.",
    topics: ["Swimmers", "Clubs", "Privacy"],
  },
  {
    q: "Is my club's data used for advertising or sold?",
    a: "No, and it never will be. Lane8 is funded by club subscriptions, not by data. Nothing about your swimmers is sold, shared or used to target advertising.",
    topics: ["Privacy", "Parents"],
  },
  {
    q: "Can parents see results without standing on poolside?",
    a: "Yes. Connected family members see the schedule, results and coach messages for their swimmer, in plain language, as soon as they are entered. You choose how much arrives as a notification and what waits until you open the app.",
    topics: ["Parents"],
  },
  {
    q: "How do video notes work?",
    a: "A coach marks the exact moment in a clip and writes the note. The note is attached to that timestamp, linked to the session and the swimmer's goal, and appears on the swimmer's timeline. Tapping a note jumps the video straight to that moment.",
    topics: ["Coaches", "Swimmers"],
  },
  {
    q: "Does Lane8 handle meet entries and heat sheets?",
    a: "Yes. Entries are drawn from each swimmer's record, heat sheets are generated per meet, and results flow back into every swimmer's history as soon as they are entered — including personal bests, which are flagged automatically.",
    topics: ["Clubs", "Coaches"],
  },
  {
    q: "What devices and browsers does it work on?",
    a: "Lane8 works in any modern browser on phones, tablets, laptops and desktops — no app store download required. Swimmers mostly use their phones; coaches prefer tablets on the deck; the club office runs in a browser window.",
    topics: ["Getting started", "Swimmers"],
  },
  {
    q: "What does it cost, and is there a trial?",
    a: "Lane8 is priced per club, based on size, and every club starts with a free trial period with the full feature set. Swimmers and families are included through their club — there is no separate charge for them. Ask for a demo and we will walk you through it with your club's numbers.",
    topics: ["Clubs", "Getting started", "Parents"],
  },
];

const SUGGESTED = [0, 4, 6]; // indices into QAS shown as starter questions

function Answer({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          className="overflow-hidden"
        >
          <p className="pt-3 text-[14.5px] leading-relaxed text-muted-foreground">{children}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Faq() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QAS.map((qa, i) => ({ qa, i })).filter(({ qa }) => {
      if (topic && !qa.topics.includes(topic)) return false;
      if (!q) return true;
      return qa.q.toLowerCase().includes(q) || qa.a.toLowerCase().includes(q);
    });
  }, [query, topic]);

  const empty = results.length === 0;

  return (
    <section id="faq" className="relative px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto max-w-4xl">
        <SectionHeader
          index="06"
          label="FAQ"
          title="Good questions. Clear answers."
          lead="Straight answers about how Lane8 works, what happens to your data, and what it takes to get started."
        />

        {/* Search */}
        <div className="relative mt-12">
          <Search className="absolute top-1/2 left-5 size-4.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the answers…"
            aria-label="Search frequently asked questions"
            className="h-14 w-full rounded-[18px] border border-foreground/15 bg-midnight/50 pr-5 pl-12 text-[15px] text-foreground placeholder:text-muted-foreground/70 focus:border-aqua/60 focus:outline-hidden"
          />
        </div>

        {/* Topic chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={topic === t}
              onClick={() => setTopic((v) => (v === t ? null : t))}
              className={cn(
                "h-9 rounded-full border px-4 font-mono text-[11px] tracking-[0.1em] uppercase transition-colors",
                topic === t
                  ? "border-aqua/60 bg-primary/15 text-aqua"
                  : "border-foreground/15 text-muted-foreground hover:border-foreground/35 hover:text-foreground",
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Suggested questions */}
        {query === "" && topic === null && open === null && (
          <div className="mt-8">
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              Start with a question
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SUGGESTED.map((si) => (
                <button
                  key={si}
                  type="button"
                  onClick={() => setOpen(si)}
                  className="rounded-full border border-foreground/15 bg-midnight/40 px-4 py-2.5 text-[13px] text-foreground transition-colors hover:border-aqua/50 hover:text-aqua"
                >
                  {QAS[si]!.q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        <div className="mt-8 divide-y divide-foreground/10 border-y border-foreground/10">
          {results.map(({ qa, i }) => {
            const isOpen = open === i;
            return (
              <div key={qa.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <span className={cn("font-display text-lg font-medium tracking-tight sm:text-xl", isOpen && "text-aqua")}>
                    {qa.q}
                  </span>
                  <ChevronDown
                    className={cn("size-5 shrink-0 text-muted-foreground transition-transform duration-300", isOpen && "rotate-180 text-aqua")}
                    aria-hidden
                  />
                </button>
                <Answer open={isOpen}>{qa.a}</Answer>
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {empty && (
          <div className="mt-8 rounded-[24px] border border-dashed border-foreground/20 px-8 py-14 text-center">
            <p className="font-display text-2xl font-semibold tracking-tight">No answer yet. Ask us.</p>
            <p className="mx-auto mt-3 max-w-md text-[15px] text-muted-foreground">
              Send the question to hello@lane8.example and we will answer — and probably add it here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
