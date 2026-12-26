import { cn } from "cn";

import { WEEK_CELL_CLASS, WEEK_GRID_CLASS } from "./week-layout";

const CELLS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun", "month"];

/** The frame of the week's screen, before the week itself is known. */
export function DiarySkeleton() {
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh" aria-hidden>
      <div className="box-content flex min-h-16 items-center px-4 pt-(--top-inset)">
        <div className="h-5 w-32 animate-pulse rounded-sm bg-muted" />
      </div>
      <div className={WEEK_GRID_CLASS}>
        {CELLS.map((cell) => (
          <div key={cell} className={cn(WEEK_CELL_CLASS, "ps-3 pt-2.5")}>
            <div className="size-6 animate-pulse rounded-sm bg-muted" />
          </div>
        ))}
      </div>
      <div className="h-23 border-t lg:hidden" />
    </div>
  );
}
