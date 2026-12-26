/** Two columns of days on a phone, two rows on a computer; the last cell is the month's. */
export const WEEK_GRID_CLASS =
  "grid flex-1 grid-flow-col grid-cols-2 grid-rows-[repeat(4,minmax(7rem,1fr))] border-t lg:grid-flow-row lg:grid-cols-4 lg:grid-rows-[repeat(2,minmax(0,1fr))]";

export const WEEK_CELL_CLASS =
  "border-b nth-[4n]:border-b-0 nth-[-n+4]:border-e lg:border-e lg:border-b-0 lg:nth-[-n+4]:border-b lg:nth-[4n]:border-e-0";
