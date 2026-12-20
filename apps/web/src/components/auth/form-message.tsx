import { CircleAlert, CircleCheck } from "lucide-react";

/** Form result. The live region is always present so screen readers announce changes. */
export function FormMessage({
  error,
  success,
}: {
  error?: string | null;
  success?: string | null;
}) {
  const text = error ?? success;
  const Icon = error ? CircleAlert : CircleCheck;
  return (
    <div role={error ? "alert" : "status"}>
      {text && (
        <p
          className={`flex gap-2 rounded-control border p-3 text-sm ${error ? "border-danger text-danger" : "border-border bg-soft text-soft-foreground"}`}
        >
          <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{text}</span>
        </p>
      )}
    </div>
  );
}
