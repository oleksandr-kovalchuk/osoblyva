"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useQueryStates } from "nuqs";
import { startTransition, useEffect, useOptimistic, useRef } from "react";

import { monthRange, startOfWeek, type IsoDate, type YearMonth } from "../lib/calendar";
import type { LoadedPeriod } from "../lib/diary-data";
import { resolveLocation, type DiaryLocation } from "../lib/diary-location";
import {
  diaryParsers,
  loadDiaryParams,
  toDiaryAddress,
  type DiaryParams,
} from "../lib/diary-params";

function isLoaded({ monday, month }: DiaryLocation, loaded: LoadedPeriod): boolean {
  if (monday !== loaded.monday) return false;
  if (!month) return true;
  const { from, to } = monthRange(month);
  return from >= loaded.countsRange.from && to <= loaded.countsRange.to;
}

const NOTHING_OPEN = { day: null, month: null, new: null, edit: null };

/** One per screen: it remembers what it opened. */
export function useDiaryLocation(today: IsoDate, serverToday: IsoDate, loaded: LoadedPeriod) {
  const router = useRouter();
  const [addressParams, setParams] = useQueryStates(diaryParsers, { scroll: false });
  // Ahead of the address only during `closeSaved`
  const [params, showParams] = useOptimistic(addressParams);
  const location = resolveLocation(params, today);
  // Address -> the week it was opened over; "Back" closes only these
  const openedOver = useRef(new Map<string, IsoDate>());

  const isPanelOpen = !!(location.day ?? location.month ?? location.form);

  const currentWeek = startOfWeek(today);
  const isWeekImplied = !params.week && !params.day && !params.new;
  const isServerInOtherWeek = isWeekImplied && startOfWeek(serverToday) !== currentWeek;
  useEffect(() => {
    // The server's today can be in another week than the device's
    if (isServerInOtherWeek) {
      void setParams({ week: currentWeek }, { history: "replace", shallow: false });
    }
  }, [isServerInOtherWeek, currentWeek, setParams]);

  // "Back" can lead to a week whose load Next dropped. Not `params`: they change before the
  // address that Next shows
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const isAddressLoaded = isLoaded(resolveLocation(loadDiaryParams(searchParams), today), loaded);
  const isLoadNeeded = !isAddressLoaded && !isServerInOtherWeek;
  useEffect(() => {
    if (isLoadNeeded) router.replace(`/?${search}`, { scroll: false });
  }, [isLoadNeeded, search, router]);

  function move(patch: Partial<DiaryParams>, history: "push" | "replace"): string {
    const next = { ...params, ...patch };
    // A shallow move drops a load under way
    void setParams(patch, { history, shallow: isLoaded(resolveLocation(next, today), loaded) });
    return JSON.stringify(next);
  }

  function open(patch: Partial<DiaryParams>) {
    openedOver.current.set(move(patch, "push"), location.monday);
  }

  function toWeekParam(monday: IsoDate): IsoDate | null {
    return monday === currentWeek ? null : monday;
  }

  function goToWeek(monday: IsoDate) {
    move({ ...NOTHING_OPEN, week: toWeekParam(monday) }, isPanelOpen ? "replace" : "push");
  }

  function turnTo(patch: Partial<DiaryParams>) {
    const week = openedOver.current.get(JSON.stringify(params));
    const address = move(patch, "replace");
    if (week) openedOver.current.set(address, week);
  }

  function isOpenedHere(): boolean {
    return openedOver.current.get(JSON.stringify(params)) === location.monday;
  }

  function close() {
    if (isOpenedHere()) {
      router.back();
    } else if (location.form) {
      move({ new: null, edit: null }, "replace");
    } else {
      goToWeek(location.monday);
    }
  }

  function showWeekOf(date: IsoDate) {
    const monday = startOfWeek(date);
    if (monday !== location.monday) goToWeek(monday);
    else if (isPanelOpen) close();
  }

  function closeSaved(date: IsoDate) {
    if (!location.day || location.day === date) {
      showWeekOf(date);
    } else if (isOpenedHere()) {
      const week = openedOver.current.get(JSON.stringify({ ...params, new: null, edit: null }));
      const next = { ...params, ...NOTHING_OPEN, day: date };
      if (week) openedOver.current.set(JSON.stringify(next), week);
      const showDay = () => {
        startTransition(() => {
          showParams(next);
          router.replace(toDiaryAddress(next), { scroll: false });
        });
      };
      // First back, or "Back" would find the old day. Not `setParams`: its two moves over an
      // unfinished load make the router reload the page or hang
      window.addEventListener("popstate", showDay, { once: true });
      router.back();
    } else {
      move({ ...NOTHING_OPEN, day: date }, "replace");
    }
  }

  return {
    ...location,
    goToWeek,
    showWeekOf,
    openDay: (day: IsoDate) => (location.day ? turnTo : open)({ ...NOTHING_OPEN, day }),
    openMonth: (month: YearMonth) => (location.month ? turnTo : open)({ ...NOTHING_OPEN, month }),
    openNew: (date: IsoDate) => open({ new: date, edit: null }),
    openEdit: (id: string) => open({ edit: id, new: null }),
    close,
    closeSaved,
  };
}
