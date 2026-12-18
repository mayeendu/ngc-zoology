import { MongoClient, type Db } from "mongodb";

/** What the rest of the API needs from the database connection. */
export interface Database {
  db: Db;
  ping(): Promise<boolean>;
  close(): Promise<void>;
}

export async function connectMongo(uri: string, dbName: string): Promise<Database> {
  const client = new MongoClient(uri, {
    appName: "ngc-zoology-api",
    serverSelectionTimeoutMS: 5_000,
  });
  await client.connect();
  const db = client.db(dbName);

  return {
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
