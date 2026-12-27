import { cva } from "class-variance-authority";

/** The eighth cell is the month's; on the phone it stands fourth, under Wednesday. */
export const WEEK_GRID_CLASS =
  "grid flex-1 grid-flow-col grid-cols-2 grid-rows-[repeat(4,minmax(7rem,1fr))] border-t lg:grid-flow-row lg:grid-cols-4 lg:grid-rows-[repeat(2,minmax(0,1fr))]";

export const weekCellVariants = cva(
  // Relative, for absolute content: a long day must not stretch the row
  "relative border-b last:col-start-1 last:row-start-4 last:border-e nth-[-n+3]:border-e nth-[n+7]:border-b-0 lg:border-e lg:border-b-0 lg:last:col-start-auto lg:last:row-start-auto lg:nth-[-n+4]:border-b lg:nth-[4n]:border-e-0",
  { variants: { isToday: { true: "bg-today" } } },
);
