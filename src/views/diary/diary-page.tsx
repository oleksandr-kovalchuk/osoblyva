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
} from "@/features/diary/lib/calendar";
import type { DiaryData } from "@/features/diary/lib/diary-data";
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

async function loadDiary(monday: IsoDate): Promise<DiaryData> {
  const range = weekAndMonthRange(monday);
  const month = monthOfWeek(monday);
  const [appointments, counts, clients] = await Promise.all([
    listAppointments(range),
    countByDay(monthRange(addMonths(month, -1), addMonths(month, COUNTED_MONTHS_AHEAD))),
    listKnownClients(),
  ]);
  return { range, appointments, counts, clients };
}

async function Diary({ searchParams }: DiaryPageProps) {
  const [params] = await Promise.all([loadDiaryParams(searchParams), requirePageUser()]);
  await io();
  const serverToday = todayIn(SERVER_TIME_ZONE, new Date());
  const { monday } = resolveLocation(params, serverToday);

  return <DiaryScreen serverToday={serverToday} dataPromise={loadDiary(monday)} />;
}

export function DiaryPage({ searchParams }: DiaryPageProps) {
  return (
    <Suspense fallback={<DiarySkeleton />}>
      <Diary searchParams={searchParams} />
    </Suspense>
  );
}
