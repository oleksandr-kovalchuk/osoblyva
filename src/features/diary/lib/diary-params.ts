import { createLoader, parseAsString } from "nuqs/server";

/** Only texts here: `resolveLocation` checks them, since they depend on each other. */
export const diaryParsers = {
  week: parseAsString,
  day: parseAsString,
  month: parseAsString,
  new: parseAsString,
  edit: parseAsString,
};

export const loadDiaryParams = createLoader(diaryParsers);
