import { randomUUID } from "node:crypto";

import { auth } from "@/shared/auth/auth";

const BASE_URL = "http://localhost:3000";
export const PASSWORD = "Volosh-ka-2027";

type AuthRequest = { path: string; body: Record<string, unknown>; cookie?: string; ip?: string };

export function postAuth({ path, body, cookie, ip = "203.0.113.7" }: AuthRequest) {
  return auth.handler(
    new Request(`${BASE_URL}/api/auth${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: BASE_URL,
        "x-forwarded-for": ip,
        ...(cookie && { cookie }),
      },
      body: JSON.stringify(body),
    }),
  );
}

export function signUp(email: string, password = PASSWORD) {
  return postAuth({ path: "/sign-up/email", body: { email, password, name: email } });
}

export function signIn(email: string, password = PASSWORD) {
  return postAuth({ path: "/sign-in/email", body: { email, password } });
}

/** The session cookie of a response, as the browser would send it back. */
function readCookie(response: Response): string {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

export async function createSignedInUser() {
  const email = `${randomUUID()}@example.com`;
  await signUp(email);
  const response = await signIn(email);
  const { user } = (await response.json()) as { user: { id: string } };
  return { userId: user.id, email, cookie: readCookie(response) };
}
