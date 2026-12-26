"use client";

import { PlusIcon } from "lucide-react";
import { Suspense, use } from "react";

import { startOfWeek, type IsoDate } from "@/features/diary/lib/calendar";
import type { DiaryData, LoadedPeriod } from "@/features/diary/lib/diary-data";
import { DaySheet } from "@/features/diary/ui/day-sheet";
import { FormPanel } from "@/features/diary/ui/form-panel";
import { MonthSheet } from "@/features/diary/ui/month-sheet";
import { OfflineBanner } from "@/features/diary/ui/offline-banner";
import { useDiaryLocation } from "@/features/diary/ui/use-diary-location";
import { useRefreshOnReturn } from "@/features/diary/ui/use-refresh-on-return";
import { useToday } from "@/features/diary/ui/use-today";
import { WeekGrid } from "@/features/diary/ui/week-grid";
import { WeekHeader } from "@/features/diary/ui/week-header";
import { useKeepSignedIn } from "@/shared/auth/use-keep-signed-in";
import { Button } from "@/shared/ui/button";
import { PageMain } from "@/shared/ui/page-main";
import { SkipLink } from "@/shared/ui/skip-link";

type DiaryProps = { today: IsoDate; location: ReturnType<typeof useDiaryLocation> };

function Week({ today, location, data }: DiaryProps & { data: DiaryData | null }) {
  return (
    <WeekGrid
      monday={location.monday}
      today={today}
      data={data}
      onGoToWeek={location.goToWeek}
      onOpenDay={location.openDay}
      onOpenNew={location.openNew}
      onOpenMonth={location.openMonth}
      onEdit={location.openEdit}
      onSelectDay={location.showWeekOf}
    />
  );
}

function LoadedDiary({ dataPromise, ...props }: DiaryProps & { dataPromise: Promise<DiaryData> }) {
  const data = use(dataPromise);
  const { location } = props;

  return (
    <>
      <Week {...props} data={data} />
      <DaySheet
        // The form takes the sheet's place
        date={location.form ? null : location.day}
        data={data}
        onChangeDay={location.openDay}
        onEdit={location.openEdit}
        onAdd={location.openNew}
        onClose={location.close}
      />
      <MonthSheet
        month={location.month}
        monday={location.monday}
        today={props.today}
        data={data}
        onChangeMonth={location.openMonth}
        onSelectDay={location.showWeekOf}
        onClose={location.close}
      />
      <FormPanel
        form={location.form}
        data={data}
        onReopen={(form) =>
          form.kind === "new" ? location.openNew(form.date) : location.openEdit(form.id)
        }
        onClose={location.close}
        onSaved={location.closeSaved}
      />
    </>
  );
}

type DiaryScreenProps = {
  serverToday: IsoDate;
  loaded: LoadedPeriod;
  dataPromise: Promise<DiaryData>;
};

export function DiaryScreen({ serverToday, loaded, dataPromise }: DiaryScreenProps) {
  const today = useToday(serverToday);
  const location = useDiaryLocation(today, serverToday, loaded);
  useRefreshOnReturn();
  useKeepSignedIn();
  const { monday, goToWeek, openNew } = location;

  function handleAdd() {
    openNew(monday === startOfWeek(today) ? today : monday);
  }

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:min-h-150">
      <SkipLink mainId="week" />
      <WeekHeader monday={monday} today={today} onGoToWeek={goToWeek} onAdd={handleAdd} />
      <OfflineBanner />
      <PageMain id="week" className="flex flex-1 flex-col lg:min-h-0">
        <Suspense fallback={<Week today={today} location={location} data={null} />}>
          <LoadedDiary today={today} location={location} dataPromise={dataPromise} />
        </Suspense>
        <div className="sticky bottom-0 border-t bg-background px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:hidden">
          <Button size="lg" className="w-full" onClick={handleAdd}>
            <PlusIcon aria-hidden data-icon="inline-start" />
            Записати
          </Button>
        </div>
      </PageMain>
    </div>
  );
}
