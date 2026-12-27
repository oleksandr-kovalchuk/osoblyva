import { expect, type Page } from "@playwright/test";

import { getDay, getPanel, getWeekTitle, returnToApp, swipe } from "./diary-locators";
import { seedAppointment, test } from "./fixtures";
import { expectNoAccessibilityViolations } from "./page-checks";

test.skip(({ isMobile }) => !isMobile, "The desktop layout has scenarios of its own");

const WEEK = "/?week=2027-01-11";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime("2027-01-12T10:00:00+02:00");
});

test("shows the whole week with times and names", async ({ page, master }) => {
  await seedAppointment(master.userId, {
    date: "2027-01-12",
    time: "11:00",
    clientName: "Світлана",
  });
  await seedAppointment(master.userId, {
    date: "2027-01-12",
    time: "09:00",
    clientName: "Оля Бондар",
  });

  await page.goto(WEEK);

  await expect(getWeekTitle(page, "11–17 січня")).toBeVisible();
  const tuesday = getDay(page, "Вівторок, 12 січня, 2 записи");
  await expect(tuesday).toContainText(/09:00\s*Оля Бондар\s*11:00\s*Світлана/);
  await expect(page.getByRole("button", { name: /вільний день$/ })).toHaveCount(6);
  await expectNoAccessibilityViolations(page);
});

test("the month comes under Wednesday, and Thursday starts the second column", async ({
  page,
  master: _master,
}) => {
  await page.goto(WEEK);
  const columns = [
    [
      getDay(page, "Понеділок, 11 січня"),
      getDay(page, "Вівторок, 12 січня"),
      getDay(page, "Середа, 13 січня"),
      page.getByRole("button", { name: /Календар місяця/ }),
    ],
    [
      getDay(page, "Четвер, 14 січня"),
      getDay(page, "П.ятниця, 15 січня"),
      getDay(page, "Субота, 16 січня"),
      getDay(page, "Неділя, 17 січня"),
    ],
  ];

  const boxes = await Promise.all(
    columns.map((cells) => Promise.all(cells.map((cell) => cell.boundingBox()))),
  );

  const [left = [], right = []] = boxes;
  expect(new Set(left.map((box) => box?.x)).size).toBe(1);
  expect(new Set(right.map((box) => box?.x)).size).toBe(1);
  expect(right[0]?.x).toBeGreaterThan(left[0]?.x ?? Infinity);
  const tops = left.map((box) => box?.y ?? 0);
  expect(tops).toEqual(tops.toSorted((a, b) => a - b));
  expect(new Set(tops).size).toBe(4);
  expect(right.map((box) => box?.y)).toEqual(tops);
});

test("arrows, swipe and «Сьогодні» change the week", async ({ page, master }) => {
  await seedAppointment(master.userId, { date: "2027-02-02", time: "10:00", clientName: "Аня" });
  await page.goto("/");
  await expect(getWeekTitle(page, "11–17 січня")).toBeVisible();
  await expect(page.getByRole("button", { name: "Сьогодні" })).toBeHidden();

  await page.getByRole("button", { name: "Наступний тиждень" }).click();
  await expect(getWeekTitle(page, "18–24 січня")).toBeVisible();
  await expect(page).toHaveURL("/?week=2027-01-18");
  await swipe(page, { x: 300, y: 300 }, { x: 100, y: 300 });
  await expect(getWeekTitle(page, "25–31 січня")).toBeVisible();
  await swipe(page, { x: 300, y: 300 }, { x: 100, y: 300 });
  await expect(getWeekTitle(page, "1–7 лютого")).toBeVisible();
  await expect(getDay(page, "Вівторок, 2 лютого")).toContainText("Аня");
  await swipe(page, { x: 100, y: 300 }, { x: 300, y: 300 });
  await expect(getWeekTitle(page, "25–31 січня")).toBeVisible();

  await page.getByRole("button", { name: "Сьогодні" }).click();
  await expect(getWeekTitle(page, "11–17 січня")).toBeVisible();
  // The server's clock is in another week
  await expect(page).toHaveURL(WEEK);
  await page.goBack();
  await expect(getWeekTitle(page, "25–31 січня")).toBeVisible();
});

test("«Сьогодні» moves the keyboard focus to the week's title", async ({
  page,
  master: _master,
}) => {
  await page.goto("/?week=2027-01-25");

  await page.getByRole("button", { name: "Сьогодні" }).press("Enter");

  await expect(getWeekTitle(page, "11–17 січня")).toBeFocused();
});

async function slowDownLoads(page: Page) {
  await page.route("**/*", async (route) => {
    if (route.request().headers().rsc) await new Promise((resolve) => setTimeout(resolve, 700));
    await route.continue();
  });
}

// The next week is in another month, not loaded yet
for (const [action, act] of [
  [
    "a day is opened",
    async (page: Page) => {
      await getDay(page, "Вівторок, 2 лютого").click();
      await expect(getPanel(page)).toContainText("Аня");
      await page.keyboard.press("Escape");
    },
  ],
  [
    "the form is opened",
    async (page: Page) => {
      await page.getByRole("button", { name: "Записати", exact: true }).click();
      await expect(getPanel(page)).toBeVisible();
    },
  ],
  [
    "Back and Forward are pressed",
    async (page: Page) => {
      await page.goBack();
      await expect(getWeekTitle(page, "25–31 січня")).toBeVisible();
      await page.goForward();
    },
  ],
] as const) {
  test(`a week still loads when ${action} before it arrives`, async ({ page, master }) => {
    await seedAppointment(master.userId, {
      date: "2027-02-02",
      time: "10:00",
      clientName: "Аня",
    });
    await page.goto("/?week=2027-01-25");
    await expect(getDay(page, "Вівторок, 26 січня, вільний день")).toBeVisible();
    await slowDownLoads(page);

    await page.getByRole("button", { name: "Наступний тиждень" }).click();
    await expect(getWeekTitle(page, "1–7 лютого")).toBeVisible();
    await expect(page).toHaveURL(/week=2027-02-01/);
    await act(page);

    await expect(page.getByText("Аня").first()).toBeAttached();
  });
}

test("new data still comes after returning to the app, whatever is opened or closed meanwhile", async ({
  page,
  master,
}) => {
  await page.goto(WEEK);
  await expect(getDay(page, "Вівторок, 12 січня, вільний день")).toBeVisible();
  await page.getByRole("button", { name: /Календар місяця/ }).click();
  await expect(getPanel(page)).toBeVisible();
  await slowDownLoads(page);

  await seedAppointment(master.userId, { date: "2027-01-12", time: "10:00", clientName: "Аня" });
  await returnToApp(page);
  await page.keyboard.press("Escape");
  await expect(getPanel(page)).toBeHidden();
  await expect(getDay(page, "Вівторок, 12 січня, 1 запис")).toContainText("Аня");

  await seedAppointment(master.userId, { date: "2027-01-12", time: "11:00", clientName: "Іра" });
  await returnToApp(page);
  await getDay(page, "Вівторок, 12 січня").click();
  await expect(getPanel(page)).toContainText("Іра");
  await page.goBack();
  await expect(getPanel(page)).toBeHidden();
});

test("two fingers can zoom the week", async ({ page, master: _master }) => {
  await page.goto(WEEK);
  await expect(page.getByRole("list")).toHaveCSS("touch-action", "pan-y pinch-zoom");
});

test("collapses what does not fit into «ще 2»", async ({ page, master }) => {
  const hours = ["09", "10", "11", "12", "13", "14", "15"];
  for (const hour of hours) {
    await seedAppointment(master.userId, {
      date: "2027-01-14",
      time: `${hour}:00`,
      clientName: "Оля",
    });
  }

  await page.goto(WEEK);

  const thursday = getDay(page, "Четвер, 14 січня, 7 записів");
  const more = thursday.getByText(/^ще \d$/);
  await expect(more).toBeInViewport({ ratio: 1 });
  const shown = await thursday.getByText("Оля").count();
  await expect(more).toHaveText(`ще ${hours.length - shown}`);
});

test("on a low screen the page scrolls and cells keep 112px", async ({ page, master: _master }) => {
  await page.setViewportSize({ width: 375, height: 560 });
  await page.goto(WEEK);

  const box = await getDay(page, "Понеділок, 11 січня").boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(110);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(560);
  await expect(page.getByRole("button", { name: "Записати", exact: true })).toBeInViewport({
    ratio: 1,
  });
});

test("the header fits a 360px screen in a week between two years", async ({
  page,
  master: _master,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/?week=2026-12-28");

  const title = getWeekTitle(page, "28 грудня – 3 січня");
  await expect(title).toBeVisible();
  expect(await title.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  for (const name of ["Сьогодні", "Попередній тиждень", "Наступний тиждень"]) {
    await expect(page.getByRole("button", { name })).toBeInViewport({ ratio: 1 });
  }
  await expect(page.getByRole("link", { name: "Акаунт" })).toBeInViewport({ ratio: 1 });
});

test("marks today by the device clock, not the server's", async ({ page, master: _master }) => {
  await page.goto("/");

  await expect(getDay(page, "Вівторок, 12 січня")).toContainText("сьогодні");
  await expect(page.getByText("сьогодні", { exact: true }).filter({ visible: true })).toHaveCount(
    1,
  );
});

test("moves «сьогодні» when the app is reopened the next day", async ({
  page,
  master: _master,
}) => {
  await page.goto("/");
  await expect(getDay(page, "Вівторок, 12 січня")).toContainText("сьогодні");

  await page.clock.setFixedTime("2027-01-13T08:00:00+02:00");
  await returnToApp(page);

  await expect(getDay(page, "Середа, 13 січня")).toContainText("сьогодні");
  await expect(getDay(page, "Вівторок, 12 січня")).not.toContainText("сьогодні");
});

test("shows new data after returning to the app", async ({ page, master }) => {
  await page.goto(WEEK);
  await expect(getDay(page, "П.ятниця, 15 січня, вільний день")).toBeVisible();

  await seedAppointment(master.userId, { date: "2027-01-15", time: "10:00", clientName: "Леся" });
  await returnToApp(page);

  await expect(getDay(page, "П.ятниця, 15 січня")).toContainText("Леся");
});

test("shows «Немає інтернету» while offline and loads the week afterwards", async ({
  page,
  context,
  master,
}) => {
  await seedAppointment(master.userId, { date: "2027-02-02", time: "10:00", clientName: "Аня" });
  await page.goto("/?week=2027-01-25");
  await expect(getDay(page, "Середа, 27 січня, вільний день")).toBeVisible();
  const banner = page.getByText("Немає інтернету");
  await expect(banner).toBeHidden();

  await context.setOffline(true);
  await expect(banner).toBeVisible();
  await page.getByRole("button", { name: "Наступний тиждень" }).click();
  await expect(getWeekTitle(page, "1–7 лютого")).toBeVisible();

  await context.setOffline(false);
  await expect(banner).toBeHidden();
  await expect(getDay(page, "Вівторок, 2 лютого")).toContainText("Аня");
});

test("an invalid week in the address opens the current one", async ({ page, master: _master }) => {
  await page.goto("/?week=2027-13-99");

  await expect(getWeekTitle(page, "11–17 січня")).toBeVisible();
});

test("an unknown address leads to the 404 page", async ({ page, master: _master }) => {
  const response = await page.goto("/nothing-here");

  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "До записів" }).click();
  await expect(getWeekTitle(page, "11–17 січня")).toBeVisible();
});
