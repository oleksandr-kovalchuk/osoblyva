import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { DialogClose, DialogTitle } from "@/shared/ui/dialog";

import { useSwipe } from "./use-swipe";

type SheetHeaderProps = {
  title: string;
  labels: Record<"close" | "previous" | "next", string>;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
};

/** The handle, the title and the arrows of a sheet; a swipe down closes it too. */
export function SheetHeader({ title, labels, onPrevious, onNext, onClose }: SheetHeaderProps) {
  const swipeHandlers = useSwipe({ onSwipeDown: onClose });

  return (
    // No scrolling from here, so that the swipe reaches the sheet
    <div className="shrink-0 touch-none" {...swipeHandlers}>
      <DialogClose
        aria-label={labels.close}
        className="group/handle relative z-1 mx-auto -mt-3 -mb-4 flex w-22 items-start pt-2.75 hover:bg-transparent focus-visible:border-transparent focus-visible:ring-0"
      >
        <span className="h-1.25 w-10 rounded-full bg-muted-foreground/35 ring-ring/50 group-focus-visible/handle:bg-primary group-focus-visible/handle:ring-3" />
      </DialogClose>
      <div className="-me-3 flex items-center">
        <DialogTitle aria-live="polite" className="me-auto">
          {title}
        </DialogTitle>
        <Button variant="ghost" size="icon" aria-label={labels.previous} onClick={onPrevious}>
          <ChevronLeftIcon aria-hidden />
        </Button>
        <Button variant="ghost" size="icon" aria-label={labels.next} onClick={onNext}>
          <ChevronRightIcon aria-hidden />
        </Button>
      </div>
    </div>
  );
}
