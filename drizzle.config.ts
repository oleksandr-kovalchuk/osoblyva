import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: [
    "./src/shared/db/schema/auth.ts",
    "./src/shared/db/schema/appointment.ts",
    "./src/shared/db/schema/audit-log.ts",
  ],
  casing: "snake_case",
});
