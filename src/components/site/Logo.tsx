import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-display font-bold tracking-[-0.04em]", className)}>
      Lane<span className="text-pb">8</span>.
    </span>
  );
}
