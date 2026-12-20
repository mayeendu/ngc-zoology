import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

/**
 * A loading placeholder. Size it like the final content so the page does not jump.
 * Put `aria-busy="true"` and a text label on the region that is loading.
 */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-control bg-border", className)}
      {...props}
    />
  );
}
