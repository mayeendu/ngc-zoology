import { useId, type ReactNode } from "react";
import { cn } from "../lib/cn";

export type FieldProps = {
  label: string;
  hint?: string | undefined;
  /** Shown under the field and announced by screen readers. Replaces the hint. */
  error?: string | undefined;
};

type ControlProps = {
  id: string;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
};

export const controlClassName =
  "min-h-11 w-full rounded-control border border-muted-foreground bg-surface px-3 text-base text-foreground aria-invalid:border-danger disabled:opacity-50";

/** Label, hint and error around any form control. Spread the given props on the control. */
export function Field({
  label,
  hint,
  error,
  children,
}: FieldProps & { children: (control: ControlProps) => ReactNode }) {
  const id = useId();
  const note = error ?? hint;
  const noteId = `${id}-note`;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": note ? noteId : undefined,
      })}
      {note && (
        <p id={noteId} className={cn("text-sm", error ? "text-danger" : "text-muted-foreground")}>
          {note}
        </p>
      )}
    </div>
  );
}
