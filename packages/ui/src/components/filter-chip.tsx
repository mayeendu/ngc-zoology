import { Check } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export type FilterChipProps = Omit<ComponentProps<"button">, "aria-pressed"> & {
  selected: boolean;
};

/** An on/off filter. Put several in a `role="group"` element with a label. */
export function FilterChip({ selected, className, children, ...props }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-control border px-4 text-sm font-medium transition-colors duration-[var(--duration-press)]",
        selected
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-surface text-foreground hover:bg-soft",
        className,
      )}
      {...props}
    >
      {selected && <Check aria-hidden className="size-4" />}
      {children}
    </button>
  );
}
