import { pino } from "pino";

const SENSITIVE_FIELDS = [
  "name",
  "clientName",
  "phone",
  "note",
  "email",
  "password",
  "token",
  "cookie",
  "authorization",
];

// Not "server-only": the scripts load it outside Next
export const logger = pino({
  redact: SENSITIVE_FIELDS.flatMap((field) => [field, `*.${field}`]),
  // Date.now() fails the prerender of a static route
  timestamp: () => `,"time":${Math.round(performance.timeOrigin + performance.now())}`,
});
