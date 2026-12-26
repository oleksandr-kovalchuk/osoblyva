import { randomUUID } from "node:crypto";

import { db } from "@/shared/db/db";
import { user } from "@/shared/db/schema/auth";

export async function createUser(): Promise<string> {
  const id = randomUUID();
  const email = `${id}@example.com`;
  await db.insert(user).values({ id, name: email, email });
  return id;
}
