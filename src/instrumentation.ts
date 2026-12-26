/** Checks the variables before the server takes a request, not when a page first needs them. */
export async function register() {
  await import("@/env");
}
