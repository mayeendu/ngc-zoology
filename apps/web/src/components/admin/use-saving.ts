import { ApiError } from "@ngc/contracts";
import { type RefObject, useEffect, useState } from "react";
import type { z } from "zod";

export type Problem = "conflict" | "signedOut" | "unavailable" | "invalid";

class RequestError extends Error {
  constructor(
    readonly problem: Problem,
    readonly fields: string[] = [],
  ) {
    super(problem);
  }
}

/** The form field in an error path. Updates wrap the form, as in `notice.title`. */
const fieldOf = (path: string) => path.replace(/^(notice|event|person|office)\./, "");

/** Checks the form before it is sent. */
export function parseForm<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  throw new RequestError(
    "invalid",
    result.error.issues.map((issue) => fieldOf(issue.path.join("."))),
  );
}

export async function send<T>(
  method: "POST" | "PUT",
  path: string,
  body: object,
  schema: z.ZodType<T>,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/v1/admin/${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new RequestError("unavailable");
  }
  const json: unknown = await res.json().catch(() => null);
  if (res.ok) return schema.parse((json as { data: unknown }).data);
  if (res.status === 401 || res.status === 403) throw new RequestError("signedOut");
  if (res.status === 409) throw new RequestError("conflict");
  if (res.status === 422) {
    const issues = ApiError.safeParse(json).data?.error.issues ?? [];
    throw new RequestError(
      "invalid",
      issues.map((issue) => fieldOf(issue.path)),
    );
  }
  throw new RequestError("unavailable");
}

/** Runs one save at a time, keeps what went wrong, and moves to the first wrong field. */
export function useSaving(form: RefObject<HTMLFormElement | null>) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [badFields, setBadFields] = useState<string[]>([]);

  useEffect(() => {
    if (badFields.length > 0) {
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    }
  }, [badFields, form]);

  async function save(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    setBadFields([]);
    try {
      await action();
    } catch (error) {
      const failure = error instanceof RequestError ? error : new RequestError("unavailable");
      setProblem(failure.problem);
      setBadFields(failure.fields);
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    problem,
    save,
    /** A wrong entry in a list marks the whole field. */
    hasError: (field: string) =>
      badFields.some((bad) => bad === field || bad.startsWith(`${field}.`)),
  };
}
