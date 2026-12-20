import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { controlClassName, Field, type FieldProps } from "./field";

export type SelectFieldProps = FieldProps & Omit<ComponentProps<"select">, "id">;

/** The device's own select, which works best on phones. Pass `<option>` elements as children. */
export function SelectField({ label, hint, error, className, ...props }: SelectFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <select {...control} className={cn(controlClassName, className)} {...props} />}
    </Field>
  );
}
