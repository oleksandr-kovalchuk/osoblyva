import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Only an early answer to a visitor without a cookie: pages and actions check the session itself.
 * Never sends anyone from the sign-in page back, or an expired cookie would loop between the two.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  return NextResponse.redirect(new URL("/sign-in", request.url));
}

export const config = {
  // Everything but the auth API, Next's own files, the public pages and files with an extension
  matcher: ["/((?!api/|_next/|sign-in$|sign-up$|.*\\..*).*)"],
};
