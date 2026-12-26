"use client";

import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, UserRoundIcon } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

import { Button, buttonVariants } from "@/shared/ui/button";

import { addDays, startOfWeek, type IsoDate } from "../lib/calendar";
import { formatWeekRange } from "../lib/format";

const WEEK_DAYS = 7;

type WeekHeaderProps = {
  monday: IsoDate;
  today: IsoDate;
  onGoToWeek: (monday: IsoDate) => void;
  onAdd: () => void;
};

export function WeekHeader({ monday, today, onGoToWeek, onAdd }: WeekHeaderProps) {
  const currentWeek = startOfWeek(today);
  const title = useRef<HTMLHeadingElement>(null);

  function handleToday() {
    // The button is about to disappear, and would take the keyboard focus with it
    title.current?.focus();
    onGoToWeek(currentWeek);
  }

  return (
    <header className="flex min-h-16 items-center ps-4 pe-1 pt-[env(safe-area-inset-top)] lg:min-h-19 lg:pe-3">
      <h1
        ref={title}
        tabIndex={-1}
        aria-live="polite"
        className="me-auto text-xl leading-tight font-bold tracking-tight text-balance outline-none lg:me-3 lg:min-w-60 lg:text-2xl"
      >
        {formatWeekRange(monday)}
      </h1>
      {monday !== currentWeek && (
        <Button variant="ghost" className="px-2 lg:order-1" onClick={handleToday}>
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
      <Button className="ms-auto me-2 hidden lg:order-1 lg:flex" onClick={onAdd}>
        <PlusIcon aria-hidden data-icon="inline-start" />
        Записати
      </Button>
      <Link
        href="/account"
        aria-label="Акаунт"
        className={buttonVariants({ variant: "ghost", size: "icon", className: "lg:order-1" })}
      >
        <UserRoundIcon aria-hidden />
      </Link>
    </header>
  );
}
