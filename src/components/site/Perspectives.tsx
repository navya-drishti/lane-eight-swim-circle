import { AnimatePresence, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { MockLabel, MockShell, type MockNav } from "./MockShell";
import { PreviewTag, Reveal, SectionHeader, Segments } from "./shared";

type Tile = { col: string; row: string; label: string; body: ReactNode };
type Role = {
  id: string;
  tab: string;
  sub: string;
  preview?: boolean;
  nav: MockNav;
  who: string;
  context: string;
  lead: string;
  benefits: { title: string; text: string }[];
  tiles: [Tile, Tile, Tile, Tile];
};

function Rows({ items }: { items: [string, string][] }) {
  return (
    <ul className="mt-2 space-y-1.5">
      {items.map(([a, b]) => (
        <li key={a + b} className="flex items-baseline justify-between gap-2 text-[10px] sm:text-[11.5px]">
          <span className="truncate font-medium">{a}</span>
          <span className="shrink-0 font-mono text-ink/55">{b}</span>
        </li>
      ))}
    </ul>
  );
}

const big = "mt-1.5 font-display text-base leading-tight font-semibold tracking-tight sm:text-xl";
const bigPb = "mt-1 font-display text-2xl leading-none font-semibold tracking-tight text-pb sm:text-[34px]";
const small = "mt-1 font-mono text-[9px] text-ink/55 sm:text-[10px]";

const ROLES: Role[] = [
  {
    id: "swimmer",
    tab: "Swimmer",
    sub: "My season",
    nav: "Home",
    who: "Maya Lindqvist",
    context: "Swimmer · Senior squad",
    lead: "Know what you are working towards, and see every length move you closer.",
    benefits: [
      { title: "Goals", text: "One clear target for the season, broken into the sessions that get you there." },
      { title: "Personal bests", text: "Every PB recorded the moment it happens, with the race it came from." },
      { title: "Session history", text: "What you swam, how far and how it felt, without keeping a notebook." },
      { title: "Coach feedback", text: "Notes and clips from your coach, attached to the swim they are about." },
    ],
    tiles: [
      {
        col: "1 / 4",
        row: "1 / 2",
        label: "Season goal",
        body: (
          <>
            <p className={big}>Sub-28 · 50 Free</p>
            <Segments total={10} filled={7} className="mt-2.5" />
          </>
        ),
      },
      {
        col: "4 / 7",
        row: "1 / 2",
        label: "Personal best",
        body: (
          <>
            <p className={bigPb}>28.41</p>
            <p className="mt-1 font-mono text-[9px] text-cream/60 sm:text-[10px]">50 FREE · −0.37 s</p>
          </>
        ),
      },
      {
        col: "1 / 5",
        row: "2 / 4",
        label: "Session history",
        body: (
          <Rows
            items={[
              ["Mon · Threshold", "3,200 m"],
              ["Tue · Sprint sets", "1,800 m"],
              ["Thu · Technique", "2,400 m"],
              ["Sat · Race pace", "2,000 m"],
            ]}
          />
        ),
      },
      {
        col: "5 / 7",
        row: "2 / 4",
        label: "Coach feedback",
        body: (
          <>
            <p className="mt-2 text-[10px] leading-snug sm:text-[12px]">
              “Great hold on the back half. Keep the head still off the wall.”
            </p>
            <p className={small}>COACH DARA</p>
          </>
        ),
      },
    ],
  },
  {
    id: "coach",
    tab: "Coach",
    sub: "My squad",
    nav: "Training Plan",
    who: "Dara Okafor",
    context: "Head coach · Senior squad",
    lead: "Spend poolside time coaching. The planning, tracking and follow-up live in one place.",
    benefits: [
      { title: "Plan sessions", text: "Build a set once and send it to the whole squad, or adjust it per swimmer." },
      { title: "Monitor athletes", text: "Attendance, volume and times for every swimmer, without chasing anyone." },
      { title: "Give video feedback", text: "Mark the exact moment in a clip and link it to the goal it supports." },
    ],
    tiles: [
      {
        col: "1 / 3",
        row: "1 / 4",
        label: "Squad · 14",
        body: (
          <ul className="mt-2 space-y-2">
            {[
              ["Maya L.", true],
              ["Jonas P.", true],
              ["Iris K.", false],
              ["Theo R.", true],
              ["Noor A.", true],
              ["Elin V.", true],
            ].map(([name, here]) => (
              <li key={String(name)} className="flex items-center gap-2 text-[10px] font-medium sm:text-[11.5px]">
                <span className={cn("size-1.5 shrink-0 rounded-full", here ? "bg-primary" : "bg-ink/20")} />
                <span className="truncate">{name}</span>
              </li>
            ))}
          </ul>
        ),
      },
      {
        col: "3 / 7",
        row: "1 / 2",
        label: "Plan session · Thu 06:00",
        body: (
          <>
            <p className="mt-1.5 font-display text-base leading-tight font-semibold tracking-tight sm:text-xl">
              8 × 100 Free @ 1:30
            </p>
            <p className="mt-1 font-mono text-[9px] text-cream/60 sm:text-[10px]">THRESHOLD · 3,000 M · LANES 1–4</p>
          </>
        ),
      },
      {
        col: "3 / 5",
        row: "2 / 4",
        label: "Attendance",
        body: (
          <div className="mt-3 flex h-[58%] items-end gap-1.5">
            {[92, 78, 100, 64, 86, 71, 40].map((h, i) => (
              <span key={i} className="flex-1 rounded-[3px] bg-primary" style={{ height: `${h}%`, opacity: 0.35 + h / 160 }} />
            ))}
          </div>
        ),
      },
      {
        col: "5 / 7",
        row: "2 / 4",
        label: "Video feedback",
        body: (
          <Rows
            items={[
              ["Maya · turn", "0:27"],
              ["Jonas · start", "0:03"],
              ["Iris · finish", "0:41"],
            ]}
          />
        ),
      },
    ],
  },
  {
    id: "family",
    tab: "Family",
    sub: "Our swimmer",
    preview: true,
    nav: "Competitions",
    who: "The Lindqvist family",
    context: "Parent view · Maya",
    lead: "Stay close to the journey without standing on poolside asking what happened.",
    benefits: [
      { title: "Schedules", text: "Training, meets and pick-up times in one calendar that updates itself." },
      { title: "Results", text: "Times and placings as soon as they are entered, in plain language." },
      { title: "Achievements", text: "The milestones worth celebrating at dinner, not just the medals." },
      { title: "Notifications", text: "Only what matters: changes, results and messages from the coach." },
    ],
    tiles: [
      {
        col: "1 / 7",
        row: "1 / 2",
        label: "This week",
        body: (
          <div className="mt-2 grid grid-cols-7 gap-1">
            {[
              ["M", "06:00"],
              ["T", "17:30"],
              ["W", ""],
              ["T", "06:00"],
              ["F", ""],
              ["S", "MEET"],
              ["S", ""],
            ].map(([d, t], i) => (
              <div
                key={i}
                className={cn(
                  "rounded-md px-1 py-1.5 text-center",
                  t === "MEET" ? "bg-primary text-cream" : t ? "bg-ink/8" : "border border-dashed border-ink/15",
                )}
              >
                <p className="font-mono text-[8px] opacity-60 sm:text-[9px]">{d}</p>
                <p className="font-mono text-[8px] font-medium sm:text-[10px]">{t || "–"}</p>
              </div>
            ))}
          </div>
        ),
      },
      {
        col: "1 / 3",
        row: "2 / 4",
        label: "Latest result",
        body: (
          <>
            <p className={bigPb}>28.41</p>
            <p className="mt-1.5 font-mono text-[9px] text-cream/60 sm:text-[10px]">50 FREE · NEW PB</p>
          </>
        ),
      },
      {
        col: "3 / 5",
        row: "2 / 4",
        label: "Achievements",
        body: (
          <Rows
            items={[
              ["First sub-29", "MAR"],
              ["10-week streak", "FEB"],
              ["Squad move-up", "JAN"],
            ]}
          />
        ),
      },
      {
        col: "5 / 7",
        row: "2 / 4",
        label: "Notifications",
        body: (
          <ul className="mt-2 space-y-1.5 text-[10px] leading-snug sm:text-[11.5px]">
            <li>Pick-up moved to 18:30</li>
            <li className="text-ink/60">Heat sheet published</li>
            <li className="text-ink/60">Coach Dara left a note</li>
          </ul>
        ),
      },
    ],
  },
  {
    id: "club",
    tab: "Club & organisers",
    sub: "Our club",
    nav: "Workout Library",
    who: "Riverside SC",
    context: "Club office · 85 swimmers",
    lead: "Run the club and its meets from the same record the swimmers and coaches use.",
    benefits: [
      { title: "Teams", text: "Squads, coaches and move-ups organised once and kept current for everyone." },
      { title: "Meets", text: "Entries, heat sheets and results flow straight from each swimmer's record." },
      { title: "Operations", text: "Lane bookings, volunteers and attendance, without another spreadsheet." },
    ],
    tiles: [
      {
        col: "1 / 4",
        row: "1 / 3",
        label: "Teams",
        body: (
          <ul className="mt-2 space-y-2">
            {[
              ["Senior", 14],
              ["Junior", 22],
              ["Development", 31],
              ["Masters", 18],
            ].map(([name, n]) => (
              <li key={String(name)}>
                <div className="flex justify-between text-[10px] font-medium sm:text-[11.5px]">
                  <span className="truncate">{name}</span>
                  <span className="font-mono text-ink/55">{n}</span>
                </div>
                <div className="mt-1 h-1 rounded-full bg-ink/10">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(Number(n) / 31) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        ),
      },
      {
        col: "4 / 7",
        row: "1 / 2",
        label: "Next meet · 14 Mar",
        body: (
          <>
            <p className="mt-1.5 font-display text-base leading-tight font-semibold tracking-tight sm:text-xl">
              Harbour City Open
            </p>
            <p className="mt-1 font-mono text-[9px] text-cream/60 sm:text-[10px]">86 ENTRIES · 3 SESSIONS</p>
          </>
        ),
      },
      {
        col: "4 / 7",
        row: "2 / 3",
        label: "Operations",
        body: (
          <Rows
            items={[
              ["Lane bookings", "12/14"],
              ["Volunteers", "9/12"],
            ]}
          />
        ),
      },
      {
        col: "1 / 7",
        row: "3 / 4",
        label: "Meet programme",
        body: (
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {[
              ["Session 1", "09:00"],
              ["Session 2", "13:30"],
              ["Finals", "17:00"],
            ].map(([a, b]) => (
              <div key={a} className="flex items-baseline justify-between gap-1 rounded-md bg-ink/8 px-2 py-1.5">
                <span className="truncate text-[9px] font-medium sm:text-[11px]">{a}</span>
                <span className="font-mono text-[8px] text-ink/55 sm:text-[10px]">{b}</span>
              </div>
            ))}
          </div>
        ),
      },
    ],
  },
];

const SPRING = { type: "spring", stiffness: 210, damping: 28 } as const;

export function Perspectives() {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const role = ROLES[index] ?? ROLES[0]!;
  const cycling = auto && inView;

  // Decided after mount: the server cannot read the visitor's motion setting.
  useEffect(() => {
    setAuto(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!cycling) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % ROLES.length), 6000);
    return () => clearInterval(id);
  }, [cycling]);

  return (
    <section id="who" className="relative px-5 pt-32 pb-32 sm:px-8 sm:pt-44 sm:pb-44">
      <div className="mx-auto max-w-7xl" ref={ref}>
        <SectionHeader
          index="01"
          label="Who it's for"
          title="One platform. Different perspectives."
          lead="The same swim looks different from the block, the deck, the stands and the club office. Lane8 shows each person their view of it."
        />

        <div
          role="tablist"
          aria-label="Choose a perspective"
          data-field-targets
          className="mt-14 grid grid-cols-2 gap-3 sm:mt-20 sm:gap-5 lg:grid-cols-4"
        >
          {ROLES.map((r, i) => {
            const on = i === index;
            return (
              <button
                key={r.id}
                type="button"
                role="tab"
                id={`role-tab-${r.id}`}
                aria-selected={on}
                aria-controls="role-panel"
                data-field-card
                onClick={() => {
                  setAuto(false);
                  setIndex(i);
                }}
                className={cn(
                  "relative overflow-hidden rounded-[24px] border p-5 text-left transition-colors sm:p-6",
                  on
                    ? "border-primary/70 bg-primary/15"
                    : "border-foreground/10 bg-midnight/45 hover:border-foreground/25",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    0{i + 1} · {r.sub}
                  </span>
                  {r.preview && <PreviewTag />}
                </span>
                <span className="mt-6 block font-display text-xl font-semibold tracking-[-0.03em] text-foreground sm:mt-8 sm:text-[28px] sm:leading-8">
                  {r.tab}
                </span>
                {on && cycling && (
                  <motion.span
                    key={`${index}-bar`}
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-aqua"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 6, ease: "linear" }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <Reveal className="mt-12 grid items-center gap-12 sm:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div id="role-panel" role="tabpanel" aria-labelledby={`role-tab-${role.id}`} className="min-h-[340px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={role.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <p className="max-w-md font-display text-2xl leading-snug font-medium tracking-[-0.02em] text-foreground">
                  {role.lead}
                </p>
                <ul className="mt-8 border-t border-foreground/10">
                  {role.benefits.map((b, i) => (
                    <li key={b.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 border-b border-foreground/10 py-4">
                      <span className="pt-1 font-mono text-[11px] text-aqua">0{i + 1}</span>
                      <div>
                        <p className="font-display text-lg font-semibold tracking-tight text-foreground">{b.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{b.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>

          <MockShell
            id="perspectives"
            active={role.nav}
            footer={
              <>
                <MockLabel>Riverside SC</MockLabel>
                <p className="text-[11px] text-ink/60">Sample club</p>
              </>
            }
          >
            <div className="p-3.5 sm:p-5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <MockLabel>{role.context}</MockLabel>
                  <p className="truncate font-display text-lg font-semibold tracking-tight sm:text-[22px]">{role.who}</p>
                </motion.div>
              </AnimatePresence>

              <div
                aria-hidden
                className="mt-3.5 grid h-[300px] grid-cols-6 gap-2 sm:mt-4 sm:h-[340px] sm:gap-2.5"
                style={{ gridTemplateRows: "repeat(3, minmax(0, 1fr))" }}
              >
                {role.tiles.map((tile, i) => {
                  const dark = i === 1;
                  return (
                    <motion.div
                      key={i}
                      layout
                      transition={SPRING}
                      style={{ gridColumn: tile.col, gridRow: tile.row, borderRadius: 14 }}
                      className={cn(
                        "min-w-0 overflow-hidden p-2.5 sm:p-3.5",
                        dark ? "bg-ink text-cream" : "border border-ink/10",
                      )}
                    >
                      <motion.div
                        key={role.id}
                        layout="position"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.35, delay: 0.18 }}
                        className="h-full"
                      >
                        <MockLabel className={dark ? "text-cream/55" : ""}>{tile.label}</MockLabel>
                        {tile.body}
                      </motion.div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </MockShell>
        </Reveal>
      </div>
    </section>
  );
}
