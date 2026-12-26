"use client";

import { useSyncExternalStore } from "react";

import { todayIn, type IsoDate } from "../lib/calendar";

const CHECK_INTERVAL_MS = 60 * 1000;

function subscribe(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  // For a computer whose tab stays open past midnight
  const interval = setInterval(onChange, CHECK_INTERVAL_MS);
  return () => {
    document.removeEventListener("visibilitychange", onChange);
    clearInterval(interval);
  };
}

function readToday(): IsoDate {
  return todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone, new Date());
}

/** Today by the device's clock; the server's guess only until the page is interactive. */
export function useToday(serverToday: IsoDate): IsoDate {
  return useSyncExternalStore(subscribe, readToday, () => serverToday);
}
