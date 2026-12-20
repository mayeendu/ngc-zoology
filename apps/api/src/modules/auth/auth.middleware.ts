import { Me, type Role } from "@ngc/contracts";
import { fromNodeHeaders } from "better-auth/node";
import type { RequestHandler, Response } from "express";
import { AppError, forbidden, unauthenticated } from "../../lib/errors";
import { type Auth, CLIENT_IP_HEADER } from "./auth";

/** Overwrites any client-supplied value, so rate limits cannot be dodged with a fake header. */
export const setClientIp: RequestHandler = (req, _res, next) => {
  req.headers[CLIENT_IP_HEADER] = req.ip ?? "";
  next();
};

/**
 * Requires a signed-in account. The account is read from the database on every request,
 * so a changed role or status applies immediately. Pending students pass this check.
 */
export function requireAuth(auth: Auth | null): RequestHandler {
  return async (req, res, next) => {
    if (!auth) throw new AppError("UNAVAILABLE", "Sign-in is not available right now");
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
      query: { disableCookieCache: true },
    });
    if (!session || session.user.status === "deactivated") throw unauthenticated();
    res.locals.me = Me.parse(session.user);
    next();
  };
}

/** The signed-in account. Only valid after `requireAuth`. */
export function currentUser(res: Response): Me {
  const me = res.locals.me as Me | undefined;
  if (!me) throw unauthenticated();
  return me;
}

/** Requires an approved account with one of the given roles. Use after `requireAuth`. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    const me = currentUser(res);
    if (me.status !== "active") throw forbidden("Your account has not been approved yet");
    if (!roles.includes(me.role)) throw forbidden();
    next();
  };
}
