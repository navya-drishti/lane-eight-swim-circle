import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Scroll-triggered reveal that fires once. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string | undefined;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  index,
  label,
  title,
  lead,
  className,
}: {
  index: string;
  label: string;
  title: string;
  lead?: string;
  className?: string | undefined;
}) {
  return (
    <Reveal className={className ?? ""}>
      <p className="font-mono text-[11px] tracking-[0.24em] text-aqua uppercase">
        {index} — {label}
      </p>
      <h2 className="mt-6 max-w-4xl font-display text-[clamp(2.1rem,4.6vw,4rem)] leading-[1] font-semibold tracking-[-0.04em] text-foreground">
        {title}
      </h2>
      {lead && <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">{lead}</p>}
    </Reveal>
  );
}

/** Marks features that are not live yet. */
export function PreviewTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-aqua/40 px-2 py-0.5 font-mono text-[9px] tracking-[0.18em] text-aqua uppercase",
        className,
      )}
    >
      Preview
    </span>
  );
}

/** Horizontal segmented bar (never a ring). */
export function Segments({
  total,
  filled,
  className,
  on = "bg-primary",
  off = "bg-ink/12",
}: {
  total: number;
  filled: number;
  className?: string | undefined;
  on?: string;
  off?: string;
}) {
  return (
    <div className={cn("flex gap-[3px]", className)}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < filled ? on : off)} />
      ))}
    </div>
  );
}
