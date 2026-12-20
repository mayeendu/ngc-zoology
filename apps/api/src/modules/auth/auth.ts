import { AccountStatus, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, Role } from "@ngc/contracts";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError } from "better-auth/api";
import type { Logger } from "pino";
import type { Database } from "../../db/mongo";
import type { SendMail } from "../../lib/mailer";

export const AUTH_BASE_PATH = "/api/v1/auth";

/** Set by our own middleware from `req.ip`, replacing anything the visitor sent. */
export const CLIENT_IP_HEADER = "x-ngc-client-ip";

export interface AuthConfig {
  database: Pick<Database, "client" | "db">;
  secret: string;
  webOrigin: string;
  sendMail: SendMail;
  logger: Logger;
  google?: { clientId: string; clientSecret: string } | undefined;
}

export function createAuth(config: AuthConfig) {
  const { database, logger, sendMail, webOrigin } = config;

  return betterAuth({
    appName: "NGC Zoology",
    baseURL: webOrigin,
    basePath: AUTH_BASE_PATH,
    secret: config.secret,
    trustedOrigins: [webOrigin],
    database: mongodbAdapter(database.db, { client: database.client }),
    telemetry: { enabled: false },

    user: {
      additionalFields: {
        // `input: false` stops visitors from setting these in sign-up and profile requests.
        role: { type: [...Role.options], required: true, defaultValue: "student", input: false },
        status: {
          type: [...AccountStatus.options],
          required: true,
          defaultValue: "pending",
          input: false,
        },
      },
    },

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }) => {
        // The token goes after "#", so browsers never send it to a server or in a referrer.
        const url = `${webOrigin}/reset-password#token=${encodeURIComponent(token)}`;
        await sendMail({
          to: user.email,
          subject: "পাসওয়ার্ড পরিবর্তন / Reset your password — NGC Zoology",
          text: `নতুন পাসওয়ার্ড দিতে এই লিংকটি খুলুন (১ ঘণ্টা কার্যকর):\nOpen this link to set a new password (valid for 1 hour):\n\n${url}`,
        });
      },
    },

    emailVerification: {
      sendOnSignIn: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendMail({
          to: user.email,
          subject: "ইমেইল যাচাই করুন / Confirm your email — NGC Zoology",
          text: `আপনার ইমেইল যাচাই করতে এই লিংকটি খুলুন:\nOpen this link to confirm your email:\n\n${url}`,
        });
      },
    },

    ...(config.google ? { socialProviders: { google: config.google } } : {}),

    databaseHooks: {
      session: {
        create: {
          before: async (session, ctx) => {
            const user = await ctx?.context.internalAdapter.findUserById(session.userId);
            if ((user as { status?: string } | null | undefined)?.status === "deactivated") {
              throw new APIError("FORBIDDEN", {
                code: "ACCOUNT_DEACTIVATED",
                message: "This account has been deactivated. Contact the department office.",
              });
            }
          },
        },
      },
    },

    // Limits are per IP address. They allow for a whole class sharing the college network.
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 300,
      customRules: {
        "/sign-in/email": { window: 60, max: 20 },
        "/sign-up/email": { window: 60, max: 10 },
        "/request-password-reset": { window: 60, max: 5 },
        "/send-verification-email": { window: 60, max: 5 },
        "/reset-password": { window: 60, max: 10 },
      },
    },

    advanced: {
      ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
      // Better Auth turns these checks off when NODE_ENV is "test". Keep them on everywhere,
      // so the tests cover the cross-site protection that visitors get.
      disableOriginCheck: false,
      disableCSRFCheck: false,
    },

    logger: {
      level: "warn",
      log: (level, message, ...args) => {
        const err = args.find((a) => a instanceof Error);
        logger[level === "error" ? "error" : "warn"]({ err }, `auth: ${message}`);
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
