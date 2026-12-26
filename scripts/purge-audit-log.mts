import { purgeAuditLog } from "@/shared/audit/audit-log";

const count = await purgeAuditLog(new Date());
console.log(`Removed audit rows: ${count}`);
process.exit();
