"use client";

import { useState } from "react";

import { fitRows } from "../lib/fit-rows";

type Size = { height: number; rowHeight: number };

/** A row is as tall as the element's line height. */
export function useFittingRows(total: number) {
  const [size, setSize] = useState<Size | null>(null);

  const ref = (element: HTMLElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const rowHeight = Number.parseFloat(getComputedStyle(element).lineHeight);
      setSize({ height: element.clientHeight, rowHeight });
    });
    observer.observe(element);
    return () => observer.disconnect();
  };

  // Until measured, the cell cuts off the extra rows
  const { visible, hidden } = size ? fitRows({ total, ...size }) : { visible: total, hidden: 0 };
  return { ref, visible, hidden };
}
