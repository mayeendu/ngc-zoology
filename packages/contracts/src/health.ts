import { z } from "zod";

export const DependencyState = z.enum(["up", "down", "not_configured"]);
export type DependencyState = z.infer<typeof DependencyState>;

/** Response of `GET /api/v1/health` (spec section 11). */
export const HealthReport = z.object({
  status: z.enum(["ok", "degraded", "down"]),
  version: z.string(),
  uptimeSeconds: z.number().nonnegative(),
  time: z.iso.datetime(),
  checks: z.object({
    api: DependencyState,
    database: DependencyState,
    storage: DependencyState,
  }),
});
export type HealthReport = z.infer<typeof HealthReport>;
