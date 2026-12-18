import { pino } from "pino";
import { createApp } from "./app";
import { loadEnv } from "./config/env";
import { connectMongo, type Database } from "./db/mongo";

const env = loadEnv();
const logger = pino({ level: env.LOG_LEVEL });

let database: Database | null = null;
if (env.MONGODB_URI) {
  try {
    database = await connectMongo(env.MONGODB_URI, env.MONGODB_DB);
    logger.info({ db: env.MONGODB_DB }, "Connected to MongoDB");
  } catch (err) {
    // Keep serving so /health can report the problem instead of the process crash-looping.
    logger.error({ err }, "Could not connect to MongoDB");
  }
} else {
  logger.warn("MONGODB_URI is not set: running without a database");
}

const app = createApp({
  logger,
  webOrigin: env.WEB_ORIGIN,
  health: {
    version: env.APP_VERSION,
    pingDatabase: env.MONGODB_URI ? async () => (database ? database.ping() : false) : null,
    pingStorage: null,
  },
});

const server = app.listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}`);
});

async function shutdown(signal: string) {
  logger.info({ signal }, "Shutting down");
  server.close();
  await database?.close();
  process.exit(0);
}
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
