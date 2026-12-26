import { createLoader, createSerializer, parseAsString } from "nuqs/server";

import type { DiaryParams } from "./diary-location";

/** Only texts here: `resolveLocation` checks them, since they depend on each other. */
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
  // The serializer begins with a "?" of its own, which typed routes don't see
  return `/?${toSearch(params).slice(1)}` as const;
}
