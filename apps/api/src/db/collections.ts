import type { Db, IndexDescription } from "mongodb";

const peopleIndexes: IndexDescription[] = [
  { key: { slug: 1 }, unique: true },
  { key: { status: 1, sortPosition: 1, rank: 1, "name.en": 1, _id: 1 } },
  { key: { updatedAt: -1, _id: -1 } },
];

/**
 * Indexes per collection. Each feature module adds its collections here when it is built,
 * so every index matches a real query. The first five belong to Better Auth.
 */
export const collectionIndexes: Record<string, IndexDescription[]> = {
  user: [{ key: { email: 1 }, unique: true }, { key: { role: 1, status: 1, createdAt: -1 } }],
  session: [
    { key: { token: 1 }, unique: true },
    { key: { userId: 1 } },
    { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
  ],
  account: [{ key: { providerId: 1, accountId: 1 }, unique: true }, { key: { userId: 1 } }],
  verification: [{ key: { identifier: 1 } }, { key: { expiresAt: 1 }, expireAfterSeconds: 0 }],
  rateLimit: [{ key: { key: 1 }, unique: true }],
  auditEvents: [
    { key: { at: -1 } },
    { key: { actorId: 1, at: -1 } },
    { key: { targetType: 1, targetId: 1, at: -1 } },
  ],
  enquiries: [
    { key: { reference: 1 }, unique: true },
    { key: { status: 1, _id: -1 } },
    { key: { deleteAt: 1 }, expireAfterSeconds: 0 },
  ],
  requestCounts: [{ key: { expiresAt: 1 }, expireAfterSeconds: 0 }],
  events: [
    { key: { slug: 1 }, unique: true },
    { key: { status: 1, startKey: 1, _id: 1 } },
    { key: { updatedAt: -1, _id: -1 } },
  ],
  notices: [
    { key: { slug: 1 }, unique: true },
    { key: { status: 1, pinned: -1, publishedAt: -1, _id: -1 } },
    { key: { updatedAt: -1, _id: -1 } },
  ],
  staff: peopleIndexes,
  teachers: peopleIndexes,
};

/** Creates missing collections and indexes. Safe to run on every start. */
export async function ensureIndexes(db: Db): Promise<void> {
  for (const [name, indexes] of Object.entries(collectionIndexes)) {
    await db.collection(name).createIndexes(indexes);
  }
}
