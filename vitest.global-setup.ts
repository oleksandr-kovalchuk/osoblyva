import { PostgreSqlContainer } from "@testcontainers/postgresql";

export async function setup() {
  const container = await new PostgreSqlContainer("postgres:18").start();
  process.env.DATABASE_URL = container.getConnectionUri();
  delete process.env.DATABASE_URL_UNPOOLED;
  await import("./src/migrate.mjs");
  return () => container.stop();
}
