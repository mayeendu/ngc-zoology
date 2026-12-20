import type { Database } from "../../db/mongo";
import { recordAudit } from "../audit/audit";
import type { Auth } from "./auth";

/**
 * Creates the first admin and sends a link to choose a password (spec section 12: the first
 * admin is provisioned privately). Refuses once an admin exists, and never promotes an
 * existing account, because anyone could have signed up with that address.
 */
export async function createFirstAdmin(
  auth: Auth,
  database: Pick<Database, "db">,
  input: { email: string; name: string },
): Promise<void> {
  const email = input.email.trim().toLowerCase();
  const users = database.db.collection("user");
  if (await users.findOne({ role: "admin" })) throw new Error("An admin account already exists");
  if (await users.findOne({ email })) {
    throw new Error("An account with this email already exists. Use a different email");
  }

  const { internalAdapter } = await auth.$context;
  const user = await internalAdapter.createUser(
    { email, name: input.name.trim(), emailVerified: true, role: "admin", status: "active" },
    { method: "admin" },
  );
  await recordAudit(database.db, {
    actorId: null,
    action: "user.admin_created",
    targetType: "user",
    targetId: user.id,
  });
  await auth.api.requestPasswordReset({ body: { email } });
}
