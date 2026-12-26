import { createHash, timingSafeEqual } from "node:crypto";

import { env } from "@/env";
import { purgeAuditLog } from "@/shared/audit/audit-log";
import { purgeExpiredSessions } from "@/shared/auth/purge-expired-sessions";
import { describeError } from "@/shared/describe-error";
import { logger } from "@/shared/logger";

function hash(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function isFromVercel(request: Request): boolean {
  const authorization = request.headers.get("authorization");
  if (!env.CRON_SECRET || !authorization) return false;
  // Hashed: `timingSafeEqual` needs equal lengths
  return timingSafeEqual(hash(authorization), hash(`Bearer ${env.CRON_SECRET}`));
}

export async function GET(request: Request): Promise<Response> {
  if (!isFromVercel(request)) return new Response("Unauthorized", { status: 401 });

  const now = new Date();
  try {
    const [auditRows, sessions] = await Promise.all([
      purgeAuditLog(now),
      purgeExpiredSessions(now),
    ]);
    logger.info({ auditRows, sessions }, "Removed outdated data");
    return Response.json({ auditRows, sessions });
  } catch (error) {
    logger.error({ source: "purge", ...describeError(error) }, "Removing outdated data failed");
    return new Response("Failed", { status: 500 });
  }
}
