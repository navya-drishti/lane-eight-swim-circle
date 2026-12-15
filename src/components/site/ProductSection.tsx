const PARTS = [
  {
    title: "Train",
    text: "Plans and sets from the coach, on every swimmer's phone before warm-up.",
    data: "8 × 100 @ 1:30",
  },
  {
    title: "Track",
    text: "Splits, stroke counts and attendance, logged as they happen on poolside.",
    data: "28.41 · 50 FREE",
  },
  {
    title: "Improve",
    text: "Video and coach feedback tied to the exact length that needs the work.",
    data: "3 notes · 2 clips",
  },
  {
    title: "Compete",
    text: "Entries, heats and lanes for the whole club, with every PB on record.",
    data: "Heat 3 · Lane 4",
  },
];

export function ProductSection() {
  return (
    <section id="product" className="relative px-5 pt-32 pb-40 sm:px-8 sm:pt-44">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-[11px] tracking-[0.24em] text-aqua uppercase">01 — Product</p>
        <h2 className="mt-6 max-w-3xl font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-foreground">
          From the first length to the final heat.
        </h2>

        <div data-field-targets className="mt-16 grid gap-5 sm:mt-24 sm:grid-cols-2 lg:grid-cols-4">
          {PARTS.map((part, i) => (
            <article
              key={part.title}
              data-field-card
              className="flex min-h-[300px] flex-col rounded-[24px] border border-foreground/10 bg-midnight/45 p-7 lg:min-h-[340px]"
            >
              <span className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground">0{i + 1}</span>
              <h3 className="mt-auto font-display text-4xl font-semibold tracking-[-0.035em] text-foreground">
                {part.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{part.text}</p>
              <p className="mt-6 border-t border-foreground/10 pt-4 font-mono text-[11px] tracking-[0.14em] text-aqua uppercase">
                {part.data}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
