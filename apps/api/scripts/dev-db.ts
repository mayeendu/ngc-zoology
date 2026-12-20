// Runs a local MongoDB for development, with data kept in apps/api/.data (not committed).
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { MongoMemoryReplSet } from "mongodb-memory-server";

const dbPath = resolve(".data/mongo");
mkdirSync(dbPath, { recursive: true });

const replSet = await MongoMemoryReplSet.create({
  replSet: { name: "rs0", count: 1, storageEngine: "wiredTiger" },
  instanceOpts: [{ port: 27018, dbPath, storageEngine: "wiredTiger" }],
});
console.warn("MongoDB is running at mongodb://127.0.0.1:27018/?replicaSet=rs0 (Ctrl+C to stop)");

const stop = async () => {
  await replSet.stop({ doCleanup: false });
  process.exit(0);
};
process.on("SIGINT", () => void stop());
process.on("SIGTERM", () => void stop());
