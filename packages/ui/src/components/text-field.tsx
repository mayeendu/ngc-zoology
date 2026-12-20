import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { controlClassName, Field, type FieldProps } from "./field";

export type TextFieldProps = FieldProps &
  Omit<ComponentProps<"input">, "id"> & {
    /** A control placed inside the field on the right, such as "show password". */
    action?: ReactNode;
  };

/** One-line input. Use `type="date"` for dates: phones show their own date picker. */
export function TextField({ label, hint, error, action, className, ...props }: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <div className="relative">
          <input
            {...control}
            className={cn(controlClassName, action && "pr-12", className)}
            {...props}
          />
          {action && <div className="absolute inset-y-0 right-0 flex items-center">{action}</div>}
        </div>
      )}
    </Field>
  );
}
