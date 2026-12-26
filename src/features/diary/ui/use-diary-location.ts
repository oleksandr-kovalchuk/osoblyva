"use client";

import { useRouter } from "next/navigation";
import { useQueryStates } from "nuqs";
import { useEffect, useRef } from "react";

import { startOfWeek, type IsoDate, type YearMonth } from "../lib/calendar";
import { resolveLocation, type DiaryParams } from "../lib/diary-location";
import { diaryParsers } from "../lib/diary-params";

const NOTHING_OPEN = { day: null, month: null, new: null, edit: null };

/** What the address opens, and the moves between its states; one per screen. */
export function useDiaryLocation(today: IsoDate, serverToday: IsoDate) {
  const router = useRouter();
  const [params, setParams] = useQueryStates(diaryParsers, { scroll: false });
  const location = resolveLocation(params, today);
  // The addresses that this hook opened over a week, with that week: "Back" closes only those
  const openedOver = useRef(new Map<string, IsoDate>());

  const currentWeek = startOfWeek(today);
  const isWeekImplied = !params.week && !params.day && !params.new;
  const isServerInOtherWeek = isWeekImplied && startOfWeek(serverToday) !== currentWeek;
  useEffect(() => {
    // The server loaded the week of its own today, so the address has to name the device's one
    if (isServerInOtherWeek) {
      void setParams({ week: currentWeek }, { history: "replace", shallow: false });
    }
  }, [isServerInOtherWeek, currentWeek, setParams]);

  function move(patch: Partial<DiaryParams>, history: "push" | "replace"): string {
    const next = { ...params, ...patch };
    const { monday, month } = resolveLocation(next, today);
    // The server is asked only for data that isn't here yet
    const shallow = monday === location.monday && month === location.month;
    void setParams(patch, { history, shallow });
    return JSON.stringify(next);
  }

  function open(patch: Partial<DiaryParams>) {
    openedOver.current.set(move(patch, "push"), location.monday);
  }

  function toWeekParam(monday: IsoDate): IsoDate | null {
    return monday === currentWeek ? null : monday;
  }

  function goToWeek(monday: IsoDate) {
    const isOverWeek = location.day ?? location.month ?? location.form;
    move({ ...NOTHING_OPEN, week: toWeekParam(monday) }, isOverWeek ? "replace" : "push");
  }

  function openDay(date: IsoDate) {
    const patch = { ...NOTHING_OPEN, day: date };
    if (!location.day) {
      open(patch);
      return;
    }
    const week = openedOver.current.get(JSON.stringify(params));
    const address = move(patch, "replace");
    if (week) openedOver.current.set(address, week);
  }

  function close() {
    if (openedOver.current.get(JSON.stringify(params)) === location.monday) {
      router.back();
    } else if (location.form) {
      move({ new: null, edit: null }, "replace");
    } else {
      goToWeek(location.monday);
    }
  }

  /** Back to where the form was opened, now showing the day the appointment went to. */
  function closeSaved(date: IsoDate) {
    if (location.day && location.day !== date) move({ ...NOTHING_OPEN, day: date }, "replace");
    else if (startOfWeek(date) === location.monday) close();
    else goToWeek(startOfWeek(date));
  }

  return {
    ...location,
    goToWeek,
    openDay,
    openMonth: (month: YearMonth) => open({ month }),
    openNew: (date: IsoDate) => open({ new: date, edit: null }),
    openEdit: (id: string) => open({ edit: id, new: null }),
    close,
    closeSaved,
  };
}
