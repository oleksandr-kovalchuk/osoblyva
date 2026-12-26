type FitRowsInput = { total: number; height: number; rowHeight: number };

/** The last line is for the number of hidden rows. */
export function fitRows({ total, height, rowHeight }: FitRowsInput) {
  const lines = Math.floor(height / rowHeight);
  const visible = total <= lines ? total : Math.max(lines - 1, 0);
  return { visible, hidden: total - visible };
}
