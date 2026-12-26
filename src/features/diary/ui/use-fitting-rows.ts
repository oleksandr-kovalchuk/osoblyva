"use client";

import { useState } from "react";

import { fitRows } from "../lib/fit-rows";

type Size = { height: number; rowHeight: number };

/** How many rows fit into the element with the returned ref; its line height is a row's height. */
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

  // Until it is measured, all rows are there and the cell cuts them off
  const { visible, hidden } = size ? fitRows({ total, ...size }) : { visible: total, hidden: 0 };
  return { ref, visible, hidden };
}
