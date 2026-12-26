import { setTimeout as sleep } from "node:timers/promises";
import { pino } from "pino";
import { createApp } from "./app";
import { loadEnv } from "./config/env";
import { ensureIndexes } from "./db/collections";
import { openDatabase, type Database } from "./db/mongo";
import { createMailer } from "./lib/mailer";
import { createAuth } from "./modules/auth/auth";

const env = loadEnv();
const logger = pino({ level: env.LOG_LEVEL });

const database = env.MONGODB_URI ? openDatabase(env.MONGODB_URI, env.MONGODB_DB) : null;
if (database) {
  void prepareDatabase(database);
} else {
  logger.warn("MONGODB_URI is not set: running without a database or sign-in");
}

const auth =
  database && env.AUTH_SECRET
    ? createAuth({
        database,
        secret: env.AUTH_SECRET,
        webOrigin: env.WEB_ORIGIN,
        sendMail: createMailer(env.NODE_ENV, logger),
        logger,
        google:
          env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
            ? { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET }
            : undefined,
      })
    : null;

const app = createApp({
  logger,
  webOrigin: env.WEB_ORIGIN,
  trustProxyHops: env.TRUST_PROXY_HOPS,
  auth,
  db: database?.db ?? null,
  health: {
    version: env.APP_VERSION,
    pingDatabase: database ? () => database.ping() : null,
    pingStorage: null,
  },
});

const server = app.listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}`);
});

/** Keeps trying, so the API recovers by itself if the database starts later. */
async function prepareDatabase({ db }: Database) {
  for (;;) {
    try {
      await ensureIndexes(db);
      logger.info({ db: db.databaseName }, "Database ready");
      return;
    } catch (err) {
      logger.error({ err }, "Could not prepare the database, retrying in 10 seconds");
      await sleep(10_000);
    }
  }
}

async function shutdown(signal: string) {
  logger.info({ signal }, "Shutting down");
  server.close();
  await database?.close();
  process.exit(0);
}
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
