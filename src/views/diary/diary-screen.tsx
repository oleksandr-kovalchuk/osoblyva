"use client";

import { PlusIcon } from "lucide-react";
import { Suspense, use, type ComponentProps } from "react";

import { startOfWeek, type IsoDate } from "@/features/diary/lib/calendar";
import type { DiaryData } from "@/features/diary/lib/diary-data";
import { OfflineBanner } from "@/features/diary/ui/offline-banner";
import { useDiaryLocation } from "@/features/diary/ui/use-diary-location";
import { useRefreshOnReturn } from "@/features/diary/ui/use-refresh-on-return";
import { useToday } from "@/features/diary/ui/use-today";
import { WeekGrid } from "@/features/diary/ui/week-grid";
import { WeekHeader } from "@/features/diary/ui/week-header";
import { Button } from "@/shared/ui/button";
import { SkipLink } from "@/shared/ui/skip-link";

type LoadedWeekProps = Omit<ComponentProps<typeof WeekGrid>, "data"> & {
  dataPromise: Promise<DiaryData>;
};

function LoadedWeek({ dataPromise, ...gridProps }: LoadedWeekProps) {
  return <WeekGrid {...gridProps} data={use(dataPromise)} />;
}

type DiaryScreenProps = { serverToday: IsoDate; dataPromise: Promise<DiaryData> };

export function DiaryScreen({ serverToday, dataPromise }: DiaryScreenProps) {
  const today = useToday(serverToday);
  const { monday, goToWeek, openDay, openNew, openMonth } = useDiaryLocation(today, serverToday);
  useRefreshOnReturn();

  const gridProps = {
    monday,
    today,
    onGoToWeek: goToWeek,
    onOpenDay: openDay,
    onOpenNew: openNew,
    onOpenMonth: openMonth,
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink mainId="week" />
      <WeekHeader monday={monday} today={today} onGoToWeek={goToWeek} />
      <OfflineBanner />
      <main id="week" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        <Suspense fallback={<WeekGrid {...gridProps} data={null} />}>
          <LoadedWeek {...gridProps} dataPromise={dataPromise} />
        </Suspense>
        <div className="sticky bottom-0 border-t bg-background px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Button
            size="lg"
            className="w-full"
            onClick={() => openNew(monday === startOfWeek(today) ? today : monday)}
          >
            <PlusIcon aria-hidden data-icon="inline-start" />
            Записати
          </Button>
        </div>
      </main>
    </div>
  );
}
