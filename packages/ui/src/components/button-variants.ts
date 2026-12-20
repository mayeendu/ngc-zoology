import { cva } from "class-variance-authority";

/**
 * Button styles without the Button component. Use them in client components that load on every
 * public page, such as the header: `Button` adds about 11 KB of JavaScript there.
 */
export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium",
    "rounded-control transition-[background-color,color,transform] duration-[var(--duration-press)]",
    "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
        secondary: "border border-border bg-surface text-foreground hover:bg-soft",
        ghost: "text-foreground hover:bg-soft",
        destructive: "bg-danger text-danger-foreground hover:opacity-90",
      },
      size: {
        sm: "min-h-9 px-3 text-sm",
        md: "min-h-11 px-4 text-sm",
        lg: "min-h-12 px-6 text-base",
        icon: "size-11",
        /** Narrow on phones, normal from tablets up. */
        compact: "min-h-11 px-2 text-sm md:px-4",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);
