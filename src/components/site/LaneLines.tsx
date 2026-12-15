import { cn } from "@/lib/utils";

const LANES = [0, 1, 2, 3, 4, 5, 6, 7];

/** The 2D version of the pool: eight thin lane lines with a travelling glint. */
export function LaneLines({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {LANES.map((lane) => (
        <div
          key={lane}
          className="absolute inset-x-0 h-px bg-linear-to-r from-transparent via-primary/45 to-transparent"
          style={{ top: `${20 + lane * 8.5}%` }}
        >
          <div
            className="lane-glint absolute -top-px h-[3px] w-[22vw] rounded-full bg-linear-to-r from-transparent via-aqua/70 to-transparent blur-[1px]"
            style={{ "--d": `${-lane * 1.9}s` } as React.CSSProperties}
          />
        </div>
      ))}
    </div>
  );
}
