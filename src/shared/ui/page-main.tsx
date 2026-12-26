"use client";

import { cn } from "cn";
import { useEffect, useRef, type ComponentProps } from "react";

let shownPath: string | null = null;

function isMovedTo(path: string): boolean {
  const isMoved = shownPath !== null && shownPath !== path;
  shownPath = path;
  return isMoved;
}

/** Takes the focus after a move from another page: Next leaves it on the link, by then hidden. */
export function PageMain({ className, ...props }: ComponentProps<"main">) {
  const main = useRef<HTMLElement>(null);

  // Runs again on "Back" too: Next hides the previous page instead of unmounting it
  useEffect(() => {
    if (isMovedTo(window.location.pathname)) main.current?.focus({ preventScroll: true });
  }, []);

  return <main ref={main} tabIndex={-1} className={cn("outline-none", className)} {...props} />;
}
