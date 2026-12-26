import { pino } from "pino";

// Not "server-only": the scripts load it outside Next, where that import throws
export const logger = pino({
  // The default Date.now() fails the prerender of a static route
  timestamp: () => `,"time":${Math.round(performance.timeOrigin + performance.now())}`,
});
