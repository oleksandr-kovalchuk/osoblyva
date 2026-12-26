type FitRowsInput = { total: number; height: number; rowHeight: number };

/** How many rows a day's cell shows; when not all fit, the last line says how many are hidden. */
export function fitRows({ total, height, rowHeight }: FitRowsInput) {
  const lines = Math.floor(height / rowHeight);
  const visible = total <= lines ? total : Math.max(lines - 1, 0);
  return { visible, hidden: total - visible };
}
