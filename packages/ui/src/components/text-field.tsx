import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";

export type TextFieldProps = Omit<ComponentProps<"input">, "id"> & {
  label: string;
  hint?: string | undefined;
  /** Shown under the field and announced by screen readers. */
  error?: string | undefined;
  /** A control placed inside the field on the right, such as "show password". */
  action?: ReactNode;
};

export function TextField({ label, hint, error, action, className, ...props }: TextFieldProps) {
  const id = useId();
  const note = error ?? hint;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={cn(
            "min-h-11 w-full rounded-control border border-muted-foreground bg-surface px-3 text-base text-foreground",
            "aria-invalid:border-danger",
            action && "pr-12",
            className,
          )}
          {...props}
        />
        {action && <div className="absolute inset-y-0 right-0 flex items-center">{action}</div>}
      </div>
      {note && (
        <p
          id={`${id}-note`}
          className={cn("text-sm", error ? "text-danger" : "text-muted-foreground")}
        >
          {note}
        </p>
      )}
    </div>
  );
}
