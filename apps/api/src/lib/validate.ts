import type { z } from "zod";
import { AppError } from "./errors";

/** Parses input with a Zod schema, throwing a VALIDATION_FAILED error with field issues. */
export function parseOrThrow<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new AppError(
      "VALIDATION_FAILED",
      "Some fields are missing or invalid",
      result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    );
  }
  return result.data;
}
