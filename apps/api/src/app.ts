import { randomUUID } from "node:crypto";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import type { Db } from "mongodb";
import type { Logger } from "pino";
import { pinoHttp } from "pino-http";
import { AppError } from "./lib/errors";
import { noStoreByDefault } from "./middleware/cache";
import { errorHandler, notFoundHandler } from "./middleware/errors";
import { AUTH_BASE_PATH, type Auth } from "./modules/auth/auth";
import { setClientIp } from "./modules/auth/auth.middleware";
import {
  adminContactRouter,
  adminEnquiriesRouter,
  contactRouter,
  enquiriesRouter,
} from "./modules/contact/contact.routes";
import { healthRouter, type HealthDeps } from "./modules/health/health.routes";
import { adminEventsRouter, eventsRouter } from "./modules/events/events.routes";
import { meRouter } from "./modules/me/me.routes";
import { adminNoticesRouter, noticesRouter } from "./modules/notices/notices.routes";
import {
  adminStaffRouter,
  adminTeachersRouter,
  staffRouter,
  teachersRouter,
} from "./modules/people/people.routes";

export interface AppDeps {
  logger: Logger;
  webOrigin: string;
  trustProxyHops?: number;
  /** Null when no database is configured: sign-in then answers 503. */
  auth: Auth | null;
  /** Without a database, content routes answer 503. */
  db?: Db | null;
  health: HealthDeps;
}

/** Builds the Express app. Dependencies are passed in so tests can replace them. */
export function createApp(deps: AppDeps): Express {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", deps.trustProxyHops ?? 1);

  app.use(
    pinoHttp({
      logger: deps.logger,
      genReqId: (req, res) => {
        const incoming = req.headers["x-request-id"];
        const id = typeof incoming === "string" && incoming.length <= 100 ? incoming : randomUUID();
        res.setHeader("X-Request-Id", id);
        return id;
      },
    }),
  );
  app.use(helmet());
  app.use(
    cors({
      origin: deps.webOrigin,
      credentials: true,
    }),
  );
  app.use(noStoreByDefault);

  // Better Auth reads the raw request body, so it must come before express.json().
  // Its endpoints keep Better Auth's own response shape: `{ code, message }` for errors.
  const { auth, db = null } = deps;
  app.all(
    `${AUTH_BASE_PATH}/*path`,
    setClientIp,
    auth
      ? toNodeHandler(auth)
      : () => {
          throw new AppError("UNAVAILABLE", "Sign-in is not available right now");
        },
  );

  app.use(express.json({ limit: "100kb" }));

  const v1 = express.Router();
  v1.use("/health", healthRouter(deps.health));
  v1.use("/me", meRouter(auth));
  v1.use("/events", eventsRouter(db, deps.webOrigin));
  v1.use("/admin/events", adminEventsRouter(db, auth));
  v1.use("/notices", noticesRouter(db));
  v1.use("/admin/notices", adminNoticesRouter(db, auth));
  v1.use("/teachers", teachersRouter(db, deps.webOrigin));
  v1.use("/admin/teachers", adminTeachersRouter(db, auth));
  v1.use("/staff", staffRouter(db));
  v1.use("/admin/staff", adminStaffRouter(db, auth));
  v1.use("/contact", contactRouter(db));
  v1.use("/admin/contact", adminContactRouter(db, auth));
  v1.use("/enquiries", enquiriesRouter(db));
  v1.use("/admin/enquiries", adminEnquiriesRouter(db, auth));
  app.use("/api/v1", v1);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
