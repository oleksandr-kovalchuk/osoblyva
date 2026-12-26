import { expect, type Page } from "@playwright/test";

import { getDay, getPanel, getWeekTitle, swipe } from "./diary-locators";
import { seedAppointment, test } from "./fixtures";
import { expectNoAccessibilityViolations } from "./page-checks";

test.skip(({ isMobile }) => !isMobile, "On a computer a day's details are in its cell");

const WEEK = "/?week=2027-01-11";
const OLIA = {
  date: "2027-01-12",
  time: "09:00",
  clientName: "Оля Бондар",
  phone: "067 000-12-34",
  note: "манікюр, гель. Алергія на акрил, взяти базу без кислоти",
};
const SVITLANA = { date: "2027-01-12", time: "11:00", clientName: "Світлана" };

/** Without the form, which closes while the sheet opens and has the same title. */
function getSheet(page: Page) {
  return getPanel(page).filter({ has: page.getByRole("button", { name: "Закрити день" }) });
}

function getTitle(page: Page, title: string) {
  return getSheet(page).getByRole("heading", { name: title, exact: true });
}

function getRow(page: Page, client: string) {
  return getSheet(page).getByRole("listitem").filter({ hasText: client });
}

async function openTuesday(page: Page) {
  await page.goto(WEEK);
  await getDay(page, "Вівторок, 12 січня").click();
  await expect(getTitle(page, "Вівторок, 12 січня")).toBeVisible();
  // The address follows the screen a moment later, and "Back" needs it
  await expect(page).toHaveURL(/day=2027-01-12/);
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime("2027-01-12T10:00:00+02:00");
});

test("shows the full note, the phone and a call link", async ({ page, master }) => {
  await seedAppointment(master.userId, OLIA);
  await seedAppointment(master.userId, SVITLANA);

  await openTuesday(page);

  const olia = getRow(page, "Оля Бондар");
  await expect(olia).toContainText("09:00");
  await expect(olia).toContainText(OLIA.note);
  await expect(olia).toContainText("067 000-12-34");
  await expect(olia.getByRole("link", { name: "Подзвонити: Оля Бондар" })).toHaveAttribute(
    "href",
    "tel:0670001234",
  );
  await expect(getRow(page, "Світлана").getByRole("link")).toHaveCount(0);
  await expectNoAccessibilityViolations(page);
});

test("a free day opens the form instead of the sheet", async ({ page, master: _master }) => {
  await page.goto(WEEK);
  await getDay(page, "Четвер, 14 січня, вільний день").click();
  await expect(getPanel(page).getByRole("heading", { name: "Четвер, 14 січня" })).toBeVisible();
  await expect(getPanel(page).getByLabel("Час")).toBeVisible();
  await expect(page).toHaveURL(`${WEEK}&new=2027-01-14`);
});

test("arrows move to the next day and across the week", async ({ page, master }) => {
  await seedAppointment(master.userId, { ...SVITLANA, date: "2027-01-17" });
  await seedAppointment(master.userId, { ...OLIA, date: "2027-01-18" });
  await page.goto(WEEK);
  await getDay(page, "Неділя, 17 січня").click();
  await expect(getRow(page, "Світлана")).toBeVisible();

  await getPanel(page).getByRole("button", { name: "Наступний день" }).click();
  await expect(getTitle(page, "Понеділок, 18 січня")).toBeVisible();
  await expect(getRow(page, "Оля Бондар")).toBeVisible();
  // The sheet hides the week from screen readers, not from the eyes
  await expect(page.locator("h1:visible")).toHaveText("18–24 січня");

  await getPanel(page).getByRole("button", { name: "Попередній день" }).click();
  await getPanel(page).getByRole("button", { name: "Попередній день" }).click();
  await expect(getTitle(page, "Субота, 16 січня")).toBeVisible();
  await expect(getPanel(page).getByText("Вільний день")).toBeVisible();
  await expect(page.locator("h1:visible")).toHaveText("11–17 січня");

  await page.goBack();
  await expect(getPanel(page)).toBeHidden();
  await expect(page).toHaveURL(WEEK);
});

test("returns to the sheet after saving or closing the form", async ({ page, master }) => {
  await seedAppointment(master.userId, OLIA);
  await openTuesday(page);

  await getPanel(page)
    .getByRole("button", { name: /Оля Бондар/ })
    .click();
  await expect(getPanel(page).getByLabel("Ім'я")).toHaveValue("Оля Бондар");
  await getPanel(page).getByRole("button", { name: "Закрити" }).click();
  await expect(getRow(page, "Оля Бондар")).toBeVisible();

  await getPanel(page).getByRole("button", { name: "Записати на 12 січня" }).click();
  await getPanel(page).getByLabel("Час").fill("15");
  await getPanel(page).getByLabel("Ім'я").fill("Настя");
  await getPanel(page).getByRole("button", { name: "Записати" }).click();
  await expect(getRow(page, "Настя")).toContainText("15:00");
  await expect(getRow(page, "Оля Бондар")).toBeVisible();

  // The message covers the last row for a few seconds, and stays for as long as the mouse is on it
  await page.mouse.move(0, 0);
  await expect(page.getByText("Записано: Настя")).toBeHidden({ timeout: 10_000 });
  await getPanel(page).getByRole("button", { name: /Настя/ }).click();
  await getPanel(page).getByRole("button", { name: "Середа, 13 січня" }).click();
  await getPanel(page).getByRole("button", { name: "Зберегти" }).click();
  await expect(getTitle(page, "Середа, 13 січня")).toBeVisible();
  await expect(getRow(page, "Настя")).toBeVisible();
});

for (const { where, turnWeek, day, week } of [
  { where: "in the same week", turnWeek: false, day: "Середа, 13 січня", week: "11–17 січня" },
  { where: "in another week", turnWeek: true, day: "Середа, 20 січня", week: "18–24 січня" },
]) {
  for (const isClosedFirst of [false, true]) {
    const way = isClosedFirst ? "after closing the new day" : "right away";
    test(`Back skips the old day of a move to a day ${where}, ${way}`, async ({ page, master }) => {
      await seedAppointment(master.userId, OLIA);
      await openTuesday(page);
      const panel = getPanel(page);
      await panel.getByRole("button", { name: /Оля Бондар/ }).click();
      if (turnWeek) await panel.getByRole("button", { name: "На тиждень пізніше" }).click();
      await panel.getByRole("button", { name: day }).click();
      await panel.getByRole("button", { name: "Зберегти" }).click();
      await expect(getTitle(page, day)).toBeVisible();
      await expect(getRow(page, "Оля Бондар")).toBeVisible();
      await expect(page.locator("h1:visible")).toHaveText(week);

      if (isClosedFirst) {
        await page.keyboard.press("Escape");
        await expect(panel).toHaveCount(0);
        await expect(getWeekTitle(page, week)).toBeVisible();
      }
      await page.goBack();

      await expect(panel).toHaveCount(0);
      // Closing a day of the week it was opened over is itself a step back, out of the diary
      if (isClosedFirst && !turnWeek) await expect(page).not.toHaveURL(/day=/);
      else await expect(page).toHaveURL(WEEK);
    });
  }
}

test("a move to a day in the same week doesn't reload the page", async ({ page, master }) => {
  await seedAppointment(master.userId, OLIA);
  await openTuesday(page);
  // As far as a real server is, so that the step back to the old day is still loading
  const client = await page.context().newCDPSession(page);
  await client.send("Network.enable");
  await client.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 100,
    downloadThroughput: -1,
    uploadThroughput: -1,
  });
  await page.evaluate(() => document.body.setAttribute("data-not-reloaded", ""));

  await getPanel(page)
    .getByRole("button", { name: /Оля Бондар/ })
    .click();
  await getPanel(page).getByRole("button", { name: "Середа, 13 січня" }).click();
  await getPanel(page).getByRole("button", { name: "Зберегти" }).click();
  await expect(getTitle(page, "Середа, 13 січня")).toBeVisible();
  await expect(getRow(page, "Оля Бондар")).toBeVisible();
  await page.waitForLoadState("networkidle");

  await expect(page.locator("body[data-not-reloaded]")).toBeAttached();
  await expect(getRow(page, "Оля Бондар")).toBeVisible();
});

test("restores a deleted appointment without leaving the sheet", async ({ page, master }) => {
  await seedAppointment(master.userId, OLIA);
  await openTuesday(page);

  await getPanel(page)
    .getByRole("button", { name: /Оля Бондар/ })
    .click();
  await getPanel(page).getByRole("button", { name: "Видалити запис" }).click();
  await expect(getPanel(page).getByText("Вільний день")).toBeVisible();
  await page.getByRole("button", { name: "Повернути" }).click();

  await expect(getRow(page, "Оля Бондар")).toBeVisible();
  await expect(getTitle(page, "Вівторок, 12 січня")).toBeVisible();
});

const WAYS_TO_CLOSE: Record<string, (page: Page) => Promise<unknown>> = {
  "the handle": (page) => getPanel(page).getByRole("button", { name: "Закрити день" }).click(),
  "a swipe down": async (page) => {
    const title = await getTitle(page, "Вівторок, 12 січня").boundingBox();
    if (!title) throw new Error("The sheet has no title");
    await swipe(page, { x: 100, y: title.y }, { x: 105, y: title.y + 120 });
  },
  "a tap outside": (page) => page.touchscreen.tap(180, 60),
  Escape: (page) => page.keyboard.press("Escape"),
  Back: (page) => page.goBack(),
};

for (const [way, close] of Object.entries(WAYS_TO_CLOSE)) {
  test(`closes by ${way}`, async ({ page, master }) => {
    await seedAppointment(master.userId, OLIA);
    await openTuesday(page);

    await close(page);

    await expect(getPanel(page)).toBeHidden();
    await expect(page).toHaveURL(WEEK);
  });
}

test("keeps line breaks and wraps a 1000-character note", async ({ page, master }) => {
  await seedAppointment(master.userId, { ...OLIA, note: `перший\nдругий\n${"а".repeat(980)}` });
  await seedAppointment(master.userId, SVITLANA);
  await openTuesday(page);

  const note = getPanel(page).getByText("перший");
  await expect(note).toHaveCSS("white-space-collapse", "preserve-breaks");
  const isWiderThanSheet = await getPanel(page).evaluate((panel) =>
    [...panel.querySelectorAll("*")].some((element) => element.scrollWidth > panel.clientWidth),
  );
  expect(isWiderThanSheet).toBe(false);
  await expect(getPanel(page).getByRole("button", { name: "Записати на" })).toBeInViewport({
    ratio: 1,
  });
  await getRow(page, "Світлана").scrollIntoViewIfNeeded();
  // Its text, since the row itself can end a fraction of a pixel outside
  await expect(getRow(page, "Світлана").getByText("11:00")).toBeInViewport({ ratio: 1 });
});
