import { io } from "next/cache";
import type { SearchParams } from "nuqs/server";
import { Suspense } from "react";

import { todayIn, weekAndMonthRange, type DateRange } from "@/features/diary/lib/calendar";
import type { DiaryData } from "@/features/diary/lib/diary-data";
import { resolveLocation } from "@/features/diary/lib/diary-location";
import { loadDiaryParams } from "@/features/diary/lib/diary-params";
import { listAppointments } from "@/features/diary/server/appointments";
import { DiarySkeleton } from "@/features/diary/ui/diary-skeleton";
import { requirePageUser } from "@/shared/auth/session";

import { DiaryScreen } from "./diary-screen";

/** Where the masters live; the device corrects it for one who doesn't. */
const SERVER_TIME_ZONE = "Europe/Kyiv";

type DiaryPageProps = { searchParams: Promise<SearchParams> };

async function loadDiary(range: DateRange): Promise<DiaryData> {
  return { ...range, appointments: await listAppointments(range) };
}

async function Diary({ searchParams }: DiaryPageProps) {
  const [params] = await Promise.all([loadDiaryParams(searchParams), requirePageUser()]);
  await io();
  const serverToday = todayIn(SERVER_TIME_ZONE, new Date());
  const { monday } = resolveLocation(params, serverToday);

  return (
    <DiaryScreen serverToday={serverToday} dataPromise={loadDiary(weekAndMonthRange(monday))} />
  );
}

export function DiaryPage({ searchParams }: DiaryPageProps) {
  return (
    <Suspense fallback={<DiarySkeleton />}>
      <Diary searchParams={searchParams} />
    </Suspense>
  );
}
