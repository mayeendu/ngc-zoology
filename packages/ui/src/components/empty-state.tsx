import type { ReactNode } from "react";

export type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  /** The next step, such as a button that clears the filters. */
  action?: ReactNode;
};

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-border px-6 py-12 text-center">
      {icon && (
        <div
          aria-hidden
          className="flex size-12 items-center justify-center rounded-control bg-soft text-soft-foreground [&_svg]:size-6"
        >
          {icon}
        </div>
      )}
      <p className="text-lg font-semibold text-heading">{title}</p>
      {description && <p className="max-w-[45ch] text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
