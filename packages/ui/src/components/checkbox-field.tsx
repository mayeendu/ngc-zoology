import { type ComponentProps, useId } from "react";

export type CheckboxFieldProps = Omit<ComponentProps<"input">, "type" | "className"> & {
  label: string;
  /** Shown under the box and announced by screen readers. */
  error?: string | undefined;
};

export function CheckboxField({ label, error, ...props }: CheckboxFieldProps) {
  const errorId = useId();
  return (
    <div>
      <label className="flex min-h-11 items-center gap-3 text-base">
        <input
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="size-5 shrink-0 accent-primary"
          {...props}
        />
        {label}
      </label>
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
