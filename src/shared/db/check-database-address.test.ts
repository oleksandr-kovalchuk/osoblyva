import { expect, test } from "vitest";

import { checkDatabaseAddress } from "./check-database-address";

const LOCAL = "postgres://postgres:postgres@localhost:5432/osoblyva";
const REAL =
  "postgresql://owner:secret@ep-example.eu-central-1.aws.neon.tech/neondb?sslmode=require";

test.each([
  ["the local database without the flag", LOCAL, false],
  ["the local database by its number", "postgres://postgres@127.0.0.1:5432/osoblyva", false],
  ["the real database with the flag", REAL, true],
])("accepts %s", (_case, address, isProduction) => {
  expect(checkDatabaseAddress(address, isProduction)).toBeNull();
});

test.each([
  ["the real database without the flag", REAL, false, /--production/],
  ["the local database with the flag", LOCAL, true, /локальна/],
  ["an address of something else", "https://console.neon.tech", true, /не адреса бази/],
  ["an empty address", "", true, /не адреса бази/],
])("refuses %s", (_case, address, isProduction, reason) => {
  const message = checkDatabaseAddress(address, isProduction);

  expect(message).toMatch(reason);
  expect(message).not.toContain("secret");
});
