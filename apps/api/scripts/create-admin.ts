// Creates the first admin:
//   pnpm --filter @ngc/api create-admin --email head@example.edu --name "Full Name"
// Prints a one-time link for choosing the password. Share it privately; it works for one hour.
import { parseArgs } from "node:util";
import { pino } from "pino";
import { z } from "zod";
import { loadEnv } from "../src/config/env";
import { ensureIndexes } from "../src/db/collections";
import { openDatabase } from "../src/db/mongo";
import { createAuth } from "../src/modules/auth/auth";
import { createFirstAdmin } from "../src/modules/auth/create-admin";

const { values } = parseArgs({ options: { email: { type: "string" }, name: { type: "string" } } });
const input = z.object({ email: z.email(), name: z.string().trim().min(1) }).safeParse(values);
const env = loadEnv();

if (!input.success) {
  console.error('Usage: create-admin --email <email> --name "<full name>"');
  process.exitCode = 1;
} else if (!env.MONGODB_URI || !env.AUTH_SECRET) {
  console.error("Set MONGODB_URI and AUTH_SECRET in apps/api/.env first");
  process.exitCode = 1;
} else {
  const database = openDatabase(env.MONGODB_URI, env.MONGODB_DB);
  try {
    await ensureIndexes(database.db);
    const auth = createAuth({
      database,
      secret: env.AUTH_SECRET,
      webOrigin: env.WEB_ORIGIN,
      logger: pino({ level: "warn" }),
      sendMail: async (mail) => console.warn(`\nAdmin created: ${mail.to}\n\n${mail.text}\n`),
    });
    await createFirstAdmin(auth, database, input.data);
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  } finally {
    await database.close();
  }
}
