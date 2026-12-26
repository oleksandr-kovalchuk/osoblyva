import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

// On Neon, the unpooled address: its pooler refuses "options"
const pool = new Pool({
  connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL,
  options: "-c lock_timeout=5s -c statement_timeout=0",
});
try {
  await migrate(drizzle({ client: pool, casing: "snake_case" }), { migrationsFolder: "drizzle" });
} finally {
  await pool.end();
}
