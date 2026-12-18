import { errorStatus, type ErrorCode, type FieldIssue } from "@ngc/contracts";

/** An error with a typed code that the error handler turns into the standard error response. */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly issues: FieldIssue[] | undefined;

  constructor(code: ErrorCode, message: string, issues?: FieldIssue[]) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = errorStatus[code];
    this.issues = issues;
  }
}

export const notFound = (what = "Resource") => new AppError("NOT_FOUND", `${what} not found`);
export const forbidden = (message = "You do not have access to this resource") =>
  new AppError("FORBIDDEN", message);
export const unauthenticated = (message = "Sign in to continue") =>
  new AppError("UNAUTHENTICATED", message);
