import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { CSSProperties, ReactNode } from "react";

/** How much of a nail is painted for 0, 1, 2, 3, 4 and 5 or more appointments. */
const POLISH = ["0%", "30%", "48%", "64%", "80%", "100%"];

const nailVariants = cva("nail", {
  variants: {
    size: {
      mini: "nail-mini",
      compact: "grid h-9.5 w-7.5 place-items-center pt-1 text-sm font-semibold",
      full: "grid h-11 w-9 place-items-center pt-1 text-md font-semibold",
    },
    state: {
      plain: "",
      selected: "bg-primary bg-none text-primary-foreground",
    },
  },
  compoundVariants: [
    {
      size: ["compact", "full"],
      state: "selected",
      // The light on the polish
      class:
        "relative after:absolute after:start-2.25 after:top-1.5 after:h-2.25 after:w-0.75 after:rotate-24 after:rounded-full after:bg-primary-foreground/60",
    },
  ],
  defaultVariants: { size: "full", state: "plain" },
});

type NailProps = VariantProps<typeof nailVariants> & { count: number; children?: ReactNode };

export function Nail({ count, size, state, children }: NailProps) {
  const polish = POLISH[Math.min(count, POLISH.length - 1)];
  return (
    <span
      className={cn(nailVariants({ size, state }))}
      style={{ "--polish": polish } as CSSProperties}
    >
      {children}
    </span>
  );
}
