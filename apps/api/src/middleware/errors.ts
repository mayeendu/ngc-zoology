import type { ApiError } from "@ngc/contracts";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../lib/errors";

/** Any request that reached no route. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError("NOT_FOUND", `No route for ${req.method} ${req.path}`));
};

function isBodyParseError(err: unknown): boolean {
  return (
    err instanceof SyntaxError &&
    typeof err === "object" &&
    "type" in err &&
    (err as { type?: string }).type === "entity.parse.failed"
  );
}

/** Turns every thrown error into the standard `{ error: { code, message } }` response. */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let appError: AppError;
  if (err instanceof AppError) {
    appError = err;
  } else if (isBodyParseError(err)) {
    appError = new AppError("BAD_REQUEST", "The request body is not valid JSON");
  } else {
    req.log?.error({ err }, "Unhandled error");
    appError = new AppError("INTERNAL", "Something went wrong. Please try again.");
  }

  const body: ApiError = {
    error: {
      code: appError.code,
      message: appError.message,
      ...(appError.issues ? { issues: appError.issues } : {}),
      requestId: String(req.id ?? ""),
    },
  };
  res.status(appError.status).set("Cache-Control", "no-store").json(body);
};
