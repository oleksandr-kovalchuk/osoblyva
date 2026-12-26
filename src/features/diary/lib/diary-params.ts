import { createLoader, createSerializer, parseAsString, type inferParserType } from "nuqs/server";

/** Checked in `resolveLocation`, since they depend on each other. */
export const diaryParsers = {
  week: parseAsString,
  day: parseAsString,
  month: parseAsString,
  new: parseAsString,
  edit: parseAsString,
};

export type DiaryParams = inferParserType<typeof diaryParsers>;

export const loadDiaryParams = createLoader(diaryParsers);

const toSearch = createSerializer(diaryParsers);

export function toDiaryAddress(params: DiaryParams) {
  // Typed routes don't see the serializer's own "?"
  return `/?${toSearch(params).slice(1)}` as const;
}
