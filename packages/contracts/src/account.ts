import { z } from "zod";
import { AccountStatus, Role } from "./enums";

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;

/** The signed-in account, returned by `GET /api/v1/me`. */
export const Me = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: Role,
  status: AccountStatus,
});
export type Me = z.infer<typeof Me>;
