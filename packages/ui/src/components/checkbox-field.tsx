import type { ComponentProps } from "react";

export type CheckboxFieldProps = Omit<ComponentProps<"input">, "type" | "className"> & {
  label: string;
};

export function CheckboxField({ label, ...props }: CheckboxFieldProps) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-base">
      <input type="checkbox" className="size-5 shrink-0 accent-primary" {...props} />
      {label}
    </label>
  );
}
