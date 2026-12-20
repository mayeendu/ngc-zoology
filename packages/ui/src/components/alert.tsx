import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

const tones = {
  info: { Icon: Info, box: "border-border bg-surface", icon: "text-primary" },
  success: { Icon: CircleCheck, box: "border-border bg-soft", icon: "text-primary" },
  danger: { Icon: CircleAlert, box: "border-danger bg-surface", icon: "text-danger" },
};

export type AlertProps = {
  tone?: keyof typeof tones;
  title?: string;
  children?: ReactNode;
  /** A next step, such as a retry button. */
  action?: ReactNode;
  className?: string;
};

/**
 * A message inside the page. It is not announced by itself: when it appears after an action,
 * render it inside an element with `role="alert"` or `role="status"` that is always present.
 */
export function Alert({ tone = "info", title, children, action, className }: AlertProps) {
  const { Icon, box, icon } = tones[tone];
  return (
    <div
      className={cn(
        "flex gap-3 rounded-control border p-4 text-sm text-foreground",
        box,
        className,
      )}
    >
      <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", icon)} />
      <div className="min-w-0 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div>{children}</div>}
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}
