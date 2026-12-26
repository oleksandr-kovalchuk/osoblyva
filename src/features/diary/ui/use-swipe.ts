"use client";

import { useRef, type TouchEvent } from "react";

const MIN_DISTANCE_PX = 60;
/** Mostly along one axis, so scrolling the page doesn't turn it. */
const MIN_AXIS_RATIO = 1.5;

type SwipeHandlers = Partial<Record<"onSwipeLeft" | "onSwipeRight" | "onSwipeDown", () => void>>;

function isAlong(distance: number, otherAxis: number): boolean {
  return distance >= MIN_DISTANCE_PX && distance >= Math.abs(otherAxis) * MIN_AXIS_RATIO;
}

export function useSwipe({ onSwipeLeft, onSwipeRight, onSwipeDown }: SwipeHandlers) {
  const start = useRef<{ x: number; y: number } | null>(null);

  function handleTouchStart({ touches }: TouchEvent) {
    const touch = touches.item(0);
    // Two fingers zoom
    start.current = touch && touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function handleTouchEnd({ changedTouches }: TouchEvent) {
    const touch = changedTouches.item(0);
    if (!start.current || !touch) return;
    const x = touch.clientX - start.current.x;
    const y = touch.clientY - start.current.y;
    start.current = null;
    if (isAlong(-x, y)) onSwipeLeft?.();
    else if (isAlong(x, y)) onSwipeRight?.();
    else if (isAlong(y, x)) onSwipeDown?.();
  }

  return { onTouchStart: handleTouchStart, onTouchEnd: handleTouchEnd };
}
