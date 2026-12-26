import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { env } from "@/env";
import { logger } from "@/shared/logger";

const MAX_CONNECTIONS = 10;
const CONNECTION_TIMEOUT_MS = 5000;

// The statement timeout is set on the role by a migration: Neon's pooler refuses it here
const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: MAX_CONNECTIONS,
  connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
});

// Closes idle connections before Vercel suspends the function; does nothing elsewhere
attachDatabasePool(pool);

// Without a listener, a connection the database drops crashes the process
pool.on("error", (error) => {
  logger.error({ reason: error.message }, "Idle database connection failed");
});

export const db = drizzle({ client: pool, casing: "snake_case" });
