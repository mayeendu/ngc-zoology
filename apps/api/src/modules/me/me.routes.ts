import type { ApiSuccess, Me } from "@ngc/contracts";
import { Router } from "express";
import type { Auth } from "../auth/auth";
import { currentUser, requireAuth } from "../auth/auth.middleware";

export function meRouter(auth: Auth | null): Router {
  const router = Router();
  router.get("/", requireAuth(auth), (_req, res) => {
    const body: ApiSuccess<Me> = { data: currentUser(res) };
    res.json(body);
  });
  return router;
}
