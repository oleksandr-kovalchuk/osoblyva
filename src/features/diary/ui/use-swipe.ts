"use client";

import { useRef, type TouchEvent } from "react";

const MIN_DISTANCE_PX = 60;
/** Mostly sideways, so scrolling the page doesn't turn it. */
const MIN_SIDEWAYS_RATIO = 1.5;

type SwipeHandlers = { onSwipeLeft: () => void; onSwipeRight: () => void };

export function useSwipe({ onSwipeLeft, onSwipeRight }: SwipeHandlers) {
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
    if (Math.abs(x) < MIN_DISTANCE_PX || Math.abs(x) < Math.abs(y) * MIN_SIDEWAYS_RATIO) return;
    if (x < 0) onSwipeLeft();
    else onSwipeRight();
  }

  return { onTouchStart: handleTouchStart, onTouchEnd: handleTouchEnd };
}
