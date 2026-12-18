import type { ApiSuccess, DependencyState, HealthReport } from "@ngc/contracts";
import { Router } from "express";

export interface HealthDeps {
  version: string;
  /** Returns true if the database answers, or null when no database is configured. */
  pingDatabase: (() => Promise<boolean>) | null;
  /** Returns true if object storage answers, or null when storage is not configured yet. */
  pingStorage: (() => Promise<boolean>) | null;
}

async function check(ping: (() => Promise<boolean>) | null): Promise<DependencyState> {
  if (!ping) return "not_configured";
  try {
    return (await ping()) ? "up" : "down";
  } catch {
    return "down";
  }
}

export function healthRouter(deps: HealthDeps): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    const [database, storage] = await Promise.all([
      check(deps.pingDatabase),
      check(deps.pingStorage),
    ]);
    const anyDown = database === "down" || storage === "down";

    const report: HealthReport = {
      status: anyDown ? "degraded" : "ok",
      version: deps.version,
      uptimeSeconds: Math.round(process.uptime()),
      time: new Date().toISOString(),
      checks: { api: "up", database, storage },
    };
    const body: ApiSuccess<HealthReport> = { data: report };
    // 503 lets uptime monitors alert when a dependency is down.
    res.status(anyDown ? 503 : 200).json(body);
  });

  return router;
}
