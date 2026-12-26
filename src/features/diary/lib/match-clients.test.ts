import { expect, test } from "vitest";

import { matchClients } from "./match-clients";

const clients = ["Оля Бондар", "Мар'яна", "Ольга", "Олена Марчук", "Олеся", "Анна-Марія"].map(
  (name) => ({ name, phone: null }),
);

function findNames(query: string) {
  return matchClients(clients, query).map(({ name }) => name);
}

test("finds the start of any word, whatever the case", () => {
  expect(findNames("бон")).toEqual(["Оля Бондар"]);
  expect(findNames("ОЛЯ б")).toEqual(["Оля Бондар"]);
  expect(findNames("марі")).toEqual(["Анна-Марія"]);
  expect(findNames("ндар")).toEqual([]);
});

test("any apostrophe is the same", () => {
  for (const query of ["мар’", "марʼ", "мар'я"]) expect(findNames(query)).toEqual(["Мар'яна"]);
});

test("returns at most three, in the given order", () => {
  expect(findNames("ол")).toEqual(["Оля Бондар", "Ольга", "Олена Марчук"]);
});

test("an empty query finds nothing", () => {
  expect(findNames(" ")).toEqual([]);
});
