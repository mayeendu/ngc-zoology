import type { RequestHandler } from "express";
import type { Db } from "mongodb";
import { AppError } from "../lib/errors";

interface RequestCount {
  _id: string;
  count: number;
  /** MongoDB deletes the record, and with it the IP address, after this time. */
  expiresAt: Date;
}

/**
 * Limits how often one IP address can use an endpoint. Better Auth limits its own endpoints.
 * The counts are in the database, so that they also hold with several API servers.
 */
export function rateLimit(
  db: Db | null,
  { name, max, windowSeconds }: { name: string; max: number; windowSeconds: number },
): RequestHandler {
  return async (req, res, next) => {
    if (db) {
      const window = Math.floor(Date.now() / 1000 / windowSeconds);
      const expiresAt = new Date((window + 1) * windowSeconds * 1000);
      const record = await db
        .collection<RequestCount>("requestCounts")
        .findOneAndUpdate(
          { _id: `${name}:${req.ip ?? ""}:${window}` },
          { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
          { upsert: true, returnDocument: "after" },
        );
      if (record && record.count > max) {
        res.set("Retry-After", String(Math.ceil((expiresAt.getTime() - Date.now()) / 1000)));
        throw new AppError("RATE_LIMITED", "Too many requests. Please try again later.");
      }
    }
    next();
  };
}
