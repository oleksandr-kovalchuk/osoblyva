"use client";

import { ChevronLeftIcon, ChevronRightIcon, UserRoundIcon } from "lucide-react";
import Link from "next/link";

import { Button, buttonVariants } from "@/shared/ui/button";

import { addDays, startOfWeek, type IsoDate } from "../lib/calendar";
import { formatWeekRange } from "../lib/format";

const WEEK_DAYS = 7;

type WeekHeaderProps = {
  monday: IsoDate;
  today: IsoDate;
  onGoToWeek: (monday: IsoDate) => void;
};

export function WeekHeader({ monday, today, onGoToWeek }: WeekHeaderProps) {
  const currentWeek = startOfWeek(today);

  return (
    <header className="flex min-h-16 items-center ps-4 pe-1 pt-[env(safe-area-inset-top)]">
      <h1
        aria-live="polite"
        className="me-auto text-xl leading-tight font-bold tracking-tight text-balance"
      >
        {formatWeekRange(monday)}
      </h1>
      {monday !== currentWeek && (
        <Button variant="ghost" className="px-2" onClick={() => onGoToWeek(currentWeek)}>
          Сьогодні
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        aria-label="Попередній тиждень"
        onClick={() => onGoToWeek(addDays(monday, -WEEK_DAYS))}
      >
        <ChevronLeftIcon aria-hidden />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Наступний тиждень"
        onClick={() => onGoToWeek(addDays(monday, WEEK_DAYS))}
      >
        <ChevronRightIcon aria-hidden />
      </Button>
      <Link
        href="/account"
        aria-label="Акаунт"
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      >
        <UserRoundIcon aria-hidden />
      </Link>
    </header>
  );
}
