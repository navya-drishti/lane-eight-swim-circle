import { motion } from "framer-motion";
import { Activity, CalendarDays, Dumbbell, Home, Ruler, Trophy, Video, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Logo } from "./Logo";

export type MockNav =
  | "Home"
  | "Training Plan"
  | "Performance"
  | "Measurements"
  | "Videos"
  | "Competitions"
  | "Workout Library";

const NAV: { label: MockNav; icon: LucideIcon }[] = [
  { label: "Home", icon: Home },
  { label: "Training Plan", icon: CalendarDays },
  { label: "Performance", icon: Activity },
  { label: "Measurements", icon: Ruler },
  { label: "Videos", icon: Video },
  { label: "Competitions", icon: Trophy },
  { label: "Workout Library", icon: Dumbbell },
];

export function MockLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("block font-mono text-[9px] tracking-[0.14em] text-ink/50 uppercase sm:text-[10px]", className)}>
      {children}
    </span>
  );
}

/** The cream product window with the Lane8 sidebar. Cream and ink live only in here. */
export function MockShell({
  id,
  active,
  children,
  className,
  footer,
}: {
  /** unique per instance, keeps the sliding highlight separate */
  id: string;
  active: MockNav;
  children: ReactNode;
  className?: string;
  footer?: ReactNode;
}) {
  return (
    <div className={cn("overflow-hidden rounded-[24px] bg-cream text-ink shadow-mockup ring-1 ring-foreground/20", className)}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)]">
        <aside aria-hidden className="flex flex-col gap-1 border-r border-ink/10 p-2.5 sm:w-[164px] sm:p-4">
          <div className="mb-3 px-1.5 text-lg sm:mb-5 sm:px-2 sm:text-xl">
            <Logo className="hidden sm:inline" />
            <span className="font-display font-bold text-pb sm:hidden">8</span>
          </div>
          {NAV.map(({ label, icon: Icon }) => {
            const on = label === active;
            return (
              <div key={label} className="relative flex items-center gap-2.5 rounded-[10px] px-2 py-2 text-[12px] font-medium">
                {on && (
                  <motion.span
                    layoutId={`${id}-nav`}
                    className="absolute inset-0 bg-ink"
                    style={{ borderRadius: 10 }}
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  />
                )}
                <Icon
                  className={cn("relative size-3.5 shrink-0 transition-colors", on ? "text-cream" : "text-ink/65")}
                  strokeWidth={1.75}
                />
                <span className={cn("relative hidden transition-colors sm:inline", on ? "text-cream" : "text-ink/65")}>
                  {label}
                </span>
              </div>
            );
          })}
          {footer && <div className="mt-auto hidden pt-6 sm:block">{footer}</div>}
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
