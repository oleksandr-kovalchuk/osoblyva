"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useQueryStates } from "nuqs";
import { startTransition, useEffect, useOptimistic, useRef } from "react";

import { monthRange, startOfWeek, type IsoDate, type YearMonth } from "../lib/calendar";
import type { LoadedPeriod } from "../lib/diary-data";
import { resolveLocation, type DiaryLocation, type DiaryParams } from "../lib/diary-location";
import { diaryParsers, loadDiaryParams, toDiaryAddress } from "../lib/diary-params";

function isLoaded({ monday, month }: DiaryLocation, loaded: LoadedPeriod): boolean {
  if (monday !== loaded.monday) return false;
  if (!month) return true;
  const { from, to } = monthRange(month);
  return from >= loaded.countsRange.from && to <= loaded.countsRange.to;
}

const NOTHING_OPEN = { day: null, month: null, new: null, edit: null };

/** What the address opens, and the moves between its states; one per screen. */
export function useDiaryLocation(today: IsoDate, serverToday: IsoDate, loaded: LoadedPeriod) {
  const router = useRouter();
  const [addressParams, setParams] = useQueryStates(diaryParsers, { scroll: false });
  // Ahead of the address only while `closeSaved` waits for the router
  const [params, showParams] = useOptimistic(addressParams);
  const location = resolveLocation(params, today);
  // The addresses that this hook opened over a week, with that week: "Back" closes only those
  const openedOver = useRef(new Map<string, IsoDate>());

  const isPanelOpen = !!(location.day ?? location.month ?? location.form);

  const currentWeek = startOfWeek(today);
  const isWeekImplied = !params.week && !params.day && !params.new;
  const isServerInOtherWeek = isWeekImplied && startOfWeek(serverToday) !== currentWeek;
  useEffect(() => {
    // The server loaded the week of its own today, so the address has to name the device's one
    if (isServerInOtherWeek) {
      void setParams({ week: currentWeek }, { history: "replace", shallow: false });
    }
  }, [isServerInOtherWeek, currentWeek, setParams]);

  // "Back" and "Forward" can lead to a week whose load Next dropped when they left it. Not `params`:
  // they change a moment before the address that Next shows
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const isAddressLoaded = isLoaded(resolveLocation(loadDiaryParams(searchParams), today), loaded);
  const isLoadNeeded = !isAddressLoaded && !isServerInOtherWeek;
  useEffect(() => {
    if (isLoadNeeded) router.replace(`/?${search}`, { scroll: false });
  }, [isLoadNeeded, search, router]);

  function move(patch: Partial<DiaryParams>, history: "push" | "replace"): string {
    const next = { ...params, ...patch };
    // A shallow move drops a load under way, so it's only for a week that is already here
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

  /** Shows another day or month on the same sheet, without a step of its own in history. */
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

  /** Back to where the form was opened, now showing the day the appointment went to. */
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
      // First back to the old day's sheet, so that "Back" doesn't find it under the new one. After a
      // save that step loads the old day anew, so one full move has to follow it: `setParams` makes
      // two, and on top of an unfinished load the router reloads the page or stops answering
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
