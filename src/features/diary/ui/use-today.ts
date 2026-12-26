"use client";

import { useSyncExternalStore } from "react";

import { todayIn, type IsoDate } from "../lib/calendar";

const CHECK_INTERVAL_MS = 60 * 1000;

function subscribe(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  // A tab can stay open past midnight
  const interval = setInterval(onChange, CHECK_INTERVAL_MS);
  return () => {
    document.removeEventListener("visibilitychange", onChange);
    clearInterval(interval);
  };
}

function readToday(): IsoDate {
  return todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone, new Date());
}

export function useToday(serverToday: IsoDate): IsoDate {
  return useSyncExternalStore(subscribe, readToday, () => serverToday);
}
