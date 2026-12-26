import { purgeAuditLog } from "@/shared/audit/audit-log";
import { purgeExpiredSessions } from "@/shared/auth/purge-expired-sessions";

const now = new Date();
const [auditRows, sessions] = await Promise.all([purgeAuditLog(now), purgeExpiredSessions(now)]);
console.log(`Removed audit rows: ${auditRows}, ended sessions: ${sessions}`);
process.exit();
