import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { controlClassName, Field, type FieldProps } from "./field";

export type TextareaFieldProps = FieldProps & Omit<ComponentProps<"textarea">, "id">;

export function TextareaField({ label, hint, error, className, ...props }: TextareaFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <textarea
          rows={4}
          {...control}
          className={cn(controlClassName, "py-2", className)}
          {...props}
        />
      )}
    </Field>
  );
}
