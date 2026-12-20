import { MongoClient, type Db } from "mongodb";

/** What the rest of the API needs from the database connection. */
export interface Database {
  client: MongoClient;
  db: Db;
  ping(): Promise<boolean>;
  close(): Promise<void>;
}

/** The driver connects on first use and reconnects by itself, so this never blocks startup. */
export function openDatabase(uri: string, dbName: string): Database {
  const client = new MongoClient(uri, {
    appName: "ngc-zoology-api",
    serverSelectionTimeoutMS: 5_000,
  });
  const db = client.db(dbName);

  return {
    client,
    db,
    async ping() {
      try {
        await db.command({ ping: 1 });
        return true;
      } catch {
        return false;
      }
    },
    close: () => client.close(),
  };
}
