import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

const MIN_SECRET_LENGTH = 32;

export const env = createEnv({
  server: {
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    BETTER_AUTH_SECRET: z.string().min(MIN_SECRET_LENGTH),
    BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
    // Only Vercel has it: without it, the daily job's route rejects every request
    CRON_SECRET: z.string().min(MIN_SECRET_LENGTH).optional(),
  },
  experimental__runtimeEnv: {},
  emptyStringAsUndefined: true,
});
