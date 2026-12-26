import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware, getIP } from "better-auth/api";

import { env } from "@/env";
import { recordAuditEvent } from "@/shared/audit/audit-log";
import { db } from "@/shared/db/db";
import { account, rateLimit, session, user, verification } from "@/shared/db/schema/auth";
import { logger } from "@/shared/logger";

import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "./password-rules";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const SESSION_DAYS = 90;

// Not "server-only": the CLI and the scripts load it outside Next, where that import throws
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    transaction: true,
    schema: { user, session, account, verification, rateLimit },
  }),
  // Below "error", Better Auth logs emails, such as one that signs up twice
  logger: { level: "error", log: (_level, message) => logger.error({ source: "auth" }, message) },
  // To the route, which logs them itself: Better Auth would print the query's values, emails included
  onAPIError: { throw: true },
  emailAndPassword: {
    enabled: true,
    // Also makes sign-up answer the same for an existing email
    autoSignIn: false,
    minPasswordLength: MIN_PASSWORD_LENGTH,
    maxPasswordLength: MAX_PASSWORD_LENGTH,
  },
  session: { expiresIn: SESSION_DAYS * DAY, updateAge: DAY },
  // Vercel sets this header itself, so a visitor can't pass for another one
  advanced: { ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for"] } },
  rateLimit: {
    storage: "database",
    customRules: {
      "/sign-in/email": { window: MINUTE, max: 10 },
      "/sign-up/email": { window: HOUR, max: 10 },
      "/delete-user": { window: MINUTE, max: 5 },
    },
  },
  user: {
    deleteUser: {
      enabled: true,
      afterDelete: ({ id }, request) =>
        recordAuditEvent({
          userId: id,
          action: "account_deleted",
          ip: request ? getIP(request, auth.options) : null,
        }),
    },
  },
  hooks: {
    before: createAuthMiddleware(async (context) => {
      if (context.path !== "/delete-user") return;
      const body = context.body as { password?: unknown } | undefined;
      // Without a password, Better Auth accepts a fresh session instead
      if (!body?.password) throw new APIError("BAD_REQUEST", { code: "PASSWORD_REQUIRED" });
    }),
    after: createAuthMiddleware(async (context) => {
      if (context.path !== "/sign-in/email") return;
      const userId = context.context.newSession?.user.id ?? null;
      await recordAuditEvent({
        userId,
        action: userId ? "sign_in" : "sign_in_failed",
        ip: context.request ? getIP(context.request, context.context.options) : null,
      });
    }),
  },
});
