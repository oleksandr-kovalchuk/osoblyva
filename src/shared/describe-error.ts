function readCode(error: unknown): unknown {
  if (!(error instanceof Error)) return undefined;
  return "code" in error ? error.code : readCode(error.cause);
}

/**
 * What a log may hold of an error: its name and the database's code. Never the message or the
 * error itself: a database error's holds the query's values, so clients' personal data.
 */
export function describeError(error: unknown): { error: string; code: unknown } {
  return { error: error instanceof Error ? error.name : typeof error, code: readCode(error) };
}
