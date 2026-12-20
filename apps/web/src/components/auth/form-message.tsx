import { Alert } from "@ngc/ui";

/** Form result. The live region is always present so screen readers announce changes. */
export function FormMessage({
  error,
  success,
}: {
  error?: string | null;
  success?: string | null;
}) {
  const text = error ?? success;
  return (
    <div role={error ? "alert" : "status"}>
      {text && <Alert tone={error ? "danger" : "success"}>{text}</Alert>}
    </div>
  );
}
