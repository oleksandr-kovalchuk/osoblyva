import { createLoader, createSerializer, parseAsString } from "nuqs/server";

import type { DiaryParams } from "./diary-location";

/** Checked in `resolveLocation`, since they depend on each other. */
export const diaryParsers = {
  week: parseAsString,
  day: parseAsString,
  month: parseAsString,
  new: parseAsString,
  edit: parseAsString,
};

export const loadDiaryParams = createLoader(diaryParsers);

const toSearch = createSerializer(diaryParsers);

export function toDiaryAddress(params: DiaryParams) {
  // Typed routes don't see the serializer's own "?"
  return `/?${toSearch(params).slice(1)}` as const;
}
