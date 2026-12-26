import { pino } from "pino";

// Not "server-only": the scripts load it outside Next
export const logger = pino({
  // Date.now() fails the prerender of a static route
  timestamp: () => `,"time":${Math.round(performance.timeOrigin + performance.now())}`,
});
