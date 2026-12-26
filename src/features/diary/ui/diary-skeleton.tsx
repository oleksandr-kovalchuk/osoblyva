const CELLS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun", "month"];

/** The frame of the week's screen, before the week itself is known. */
export function DiarySkeleton() {
  return (
    <div className="flex min-h-dvh flex-col" aria-hidden>
      <div className="flex min-h-16 items-center px-4">
        <div className="h-5 w-32 animate-pulse rounded-sm bg-muted" />
      </div>
      <div className="grid flex-1 grid-flow-col grid-cols-2 grid-rows-[repeat(4,minmax(7rem,1fr))] border-t">
        {CELLS.map((cell) => (
          <div key={cell} className="border-b pt-2.5 pl-3 nth-[-n+4]:border-e nth-[4n]:border-b-0">
            <div className="size-6 animate-pulse rounded-sm bg-muted" />
          </div>
        ))}
      </div>
      <div className="h-23 border-t" />
    </div>
  );
}
