import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import type { TestProject } from "vitest/node";

// One real MongoDB for the whole run. A replica set is needed for transactions, as on Atlas.
// The first run downloads the MongoDB binary. Data stays in apps/api/.data, not the system drive.
export default async function setup(project: TestProject) {
  const dataDir = resolve(".data");
  await mkdir(dataDir, { recursive: true });
  const dbPath = await mkdtemp(join(dataDir, "test-"));
  const replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1 },
    instanceOpts: [{ dbPath }],
  });
  project.provide("mongoUri", replSet.getUri());

  return async () => {
    await replSet.stop();
    await rm(dbPath, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
}

declare module "vitest" {
  export interface ProvidedContext {
    mongoUri: string;
  }
}
