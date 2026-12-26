import { io } from "next/cache";
import type { SearchParams } from "nuqs/server";
import { Suspense } from "react";

import {
  addMonths,
  monthOfWeek,
  monthRange,
  todayIn,
  weekAndMonthRange,
  type IsoDate,
  type DateRange,
  type YearMonth,
} from "@/features/diary/lib/calendar";
import type { DiaryData, LoadedPeriod } from "@/features/diary/lib/diary-data";
import { resolveLocation } from "@/features/diary/lib/diary-location";
import { loadDiaryParams } from "@/features/diary/lib/diary-params";
import {
  countByDay,
  listAppointments,
  listKnownClients,
} from "@/features/diary/server/appointments";
import { DiarySkeleton } from "@/features/diary/ui/diary-skeleton";
import { requirePageUser } from "@/shared/auth/session";

import { DiaryScreen } from "./diary-screen";

/** Where the masters live; the device corrects it for one who doesn't. */
const SERVER_TIME_ZONE = "Europe/Kyiv";

/** The next visit is usually in a few weeks: how busy those are shows in the form at once. */
const COUNTED_MONTHS_AHEAD = 3;

type DiaryPageProps = { searchParams: Promise<SearchParams> };

/** The months around the open week, and up to the one open in the calendar. */
function getCountsRange(monday: IsoDate, openMonth: YearMonth | null): DateRange {
  const month = monthOfWeek(monday);
  const first = addMonths(month, -1);
  const last = addMonths(month, COUNTED_MONTHS_AHEAD);
  if (openMonth && openMonth < first) return monthRange(openMonth, last);
  if (openMonth && openMonth > last) return monthRange(first, openMonth);
  return monthRange(first, last);
}

async function loadDiary({ monday, countsRange }: LoadedPeriod): Promise<DiaryData> {
  const range = weekAndMonthRange(monday);
  const [appointments, counts, clients] = await Promise.all([
    listAppointments(range),
    countByDay(countsRange),
    listKnownClients(),
  ]);
  return { range, appointments, counts, countsRange, clients };
}

async function Diary({ searchParams }: DiaryPageProps) {
  const [params] = await Promise.all([loadDiaryParams(searchParams), requirePageUser()]);
  await io();
  const serverToday = todayIn(SERVER_TIME_ZONE, new Date());
  const { monday, month } = resolveLocation(params, serverToday);

  const loaded = { monday, countsRange: getCountsRange(monday, month) };

  return <DiaryScreen serverToday={serverToday} loaded={loaded} dataPromise={loadDiary(loaded)} />;
}

export function DiaryPage({ searchParams }: DiaryPageProps) {
  return (
    <Suspense fallback={<DiarySkeleton />}>
      <Diary searchParams={searchParams} />
    </Suspense>
  );
}
