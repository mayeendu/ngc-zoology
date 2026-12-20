import type { Db } from "mongodb";

export interface AuditEvent {
  /** User id, or null for actions run from the server command line. */
  actorId: string | null;
  /** Dotted name such as "user.admin_created". */
  action: string;
  targetType: string;
  targetId: string;
  at: Date;
}

/** Records who changed what and when (spec section 12). Never store secrets here. */
export async function recordAudit(db: Db, event: Omit<AuditEvent, "at">): Promise<void> {
  await db.collection<AuditEvent>("auditEvents").insertOne({ ...event, at: new Date() });
}
