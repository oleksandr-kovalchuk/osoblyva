import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/** Pages and actions check the session. No redirect from sign-in: an expired cookie would loop. */
export function proxy(request: NextRequest) {
  // Lets an open form say that the session has ended
  const isAction = request.headers.has("next-action");
  if (isAction || getSessionCookie(request)) return NextResponse.next();
  return NextResponse.redirect(new URL("/sign-in", request.url));
}

export const config = {
  matcher: ["/((?!api/|_next/|sign-in$|sign-up$|.*\\..*).*)"],
};
