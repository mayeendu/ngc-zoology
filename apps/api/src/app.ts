import { randomUUID } from "node:crypto";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import type { Logger } from "pino";
import { pinoHttp } from "pino-http";
import { AppError } from "./lib/errors";
import { noStoreByDefault } from "./middleware/cache";
import { errorHandler, notFoundHandler } from "./middleware/errors";
import { AUTH_BASE_PATH, type Auth } from "./modules/auth/auth";
import { setClientIp } from "./modules/auth/auth.middleware";
import { healthRouter, type HealthDeps } from "./modules/health/health.routes";
import { meRouter } from "./modules/me/me.routes";

export interface AppDeps {
  logger: Logger;
  webOrigin: string;
  trustProxyHops?: number;
  /** Null when no database is configured: sign-in then answers 503. */
  auth: Auth | null;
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
  const { auth } = deps;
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
  app.use("/api/v1", v1);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
