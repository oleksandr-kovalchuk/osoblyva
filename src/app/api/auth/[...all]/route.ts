import { auth } from "@/shared/auth/auth";
import { describeError } from "@/shared/describe-error";
import { logger } from "@/shared/logger";

async function handleAuth(request: Request): Promise<Response> {
  try {
    return await auth.handler(request);
  } catch (error) {
    logger.error({ source: "auth", ...describeError(error) }, "Auth request failed");
    return Response.json({ code: "INTERNAL_SERVER_ERROR" }, { status: 500 });
  }
}

export const GET = handleAuth;
export const POST = handleAuth;
