import { expect, type Page } from "@playwright/test";

import { getDay, getPanel, getWeekTitle } from "./diary-locators";
import { seedAppointment, test } from "./fixtures";
import { expectNoAccessibilityViolations } from "./page-checks";

test.skip(({ isMobile }) => isMobile, "The phone layout has scenarios of its own");

const WEEK = "/?week=2027-01-11";
const OLIA = {
  date: "2027-01-12",
  time: "09:00",
  clientName: "Оля Бондар",
  phone: "067 000 12 34",
  note: "манікюр, гель. Алергія на акрил, взяти базу без кислоти",
};

/** A day's cell with its details; a sheet or a window over the week hides it from roles. */
function getColumn(page: Page, title: string) {
  return page
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { name: title, exact: true }) });
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime("2027-01-12T10:00:00+02:00");
});

test("shows phones and notes right in the week", async ({ page, master }) => {
  await seedAppointment(master.userId, OLIA);
  await page.goto(WEEK);

  const tuesday = getColumn(page, "Вівторок, 12 січня");
  await expect(tuesday).toContainText("сьогодні");
  await expect(tuesday.getByText("09:00")).toBeVisible();
  await expect(tuesday.getByText(OLIA.note)).toBeVisible();
  await expect(tuesday.getByText(OLIA.phone)).toBeVisible();
  await expect(tuesday.getByRole("link")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Записати", exact: true })).toHaveCount(1);
  await expectNoAccessibilityViolations(page);
});

test("a click on an appointment opens the form in a centred dialog", async ({ page, master }) => {
  await seedAppointment(master.userId, OLIA);
  await page.goto(WEEK);
  await getColumn(page, "Вівторок, 12 січня")
    .getByRole("button", { name: /Оля Бондар/ })
    .click();

  const panel = getPanel(page);
  await expect(panel.getByLabel("Ім'я")).toHaveValue("Оля Бондар");
  await expect
    .poll(async () => {
      const box = await panel.boundingBox();
      return box && [box.x + box.width / 2, box.y + box.height / 2].map(Math.round);
    })
    .toEqual([640, 450]);
  await expectNoAccessibilityViolations(page);

  await panel.getByLabel("Нотатка").fill("френч");
  await panel.getByRole("button", { name: "Зберегти" }).click();
  await expect(panel).toBeHidden();
  await expect(getColumn(page, "Вівторок, 12 січня").getByText("френч")).toBeVisible();
  await expect(page).toHaveURL(WEEK);
});

test("the plus of a day adds to that day", async ({ page, master: _master }) => {
  await page.goto(WEEK);
  await page.getByRole("button", { name: "Записати на 14 січня" }).click();
  await expect(getPanel(page).getByRole("heading", { name: "Четвер, 14 січня" })).toBeVisible();

  await getPanel(page).getByLabel("Час").fill("1430");
  await getPanel(page).getByLabel("Ім'я").fill("Настя");
  await page.keyboard.press("Enter");

  await expect(getColumn(page, "Четвер, 14 січня")).toContainText(/14:30\s*Настя/);
});

test("a day in the month opens its week", async ({ page, master }) => {
  await seedAppointment(master.userId, { ...OLIA, date: "2027-01-26" });
  await page.goto(WEEK);

  await page.getByRole("button", { name: "Вівторок, 26 січня, 1 запис" }).click();

  await expect(getWeekTitle(page, "25–31 січня")).toBeVisible();
  await expect(getColumn(page, "Вівторок, 26 січня").getByText("Оля Бондар")).toBeVisible();
  await page.goBack();
  await expect(getWeekTitle(page, "11–17 січня")).toBeVisible();
});

test("1023px shows the phone layout and 1024px the desktop one", async ({ page, master }) => {
  await seedAppointment(master.userId, OLIA);
  await page.setViewportSize({ width: 1023, height: 768 });
  await page.goto(WEEK);
  const phoneCell = getDay(page, "Вівторок, 12 січня, 1 запис");
  await expect(phoneCell).toContainText("Оля Бондар");
  await expect(getColumn(page, "Вівторок, 12 січня")).toHaveCount(0);
  await phoneCell.click();
  await expect(getPanel(page).getByText(OLIA.note)).toBeVisible();

  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(getPanel(page)).toBeHidden();
  await expect(getColumn(page, "Вівторок, 12 січня").getByText(OLIA.note)).toBeVisible();
  await expect(page.getByRole("button", { name: "Календар місяця" })).toHaveCount(0);
});

for (const address of ["/?day=2027-01-26", "/?week=2027-01-25&month=2027-03"]) {
  test(`${address} opens its week without the sheet`, async ({ page, master }) => {
    await seedAppointment(master.userId, { ...OLIA, date: "2027-01-26" });
    await page.goto(address);

    await expect(getWeekTitle(page, "25–31 січня")).toBeVisible();
    await expect(getColumn(page, "Вівторок, 26 січня").getByText("Оля Бондар")).toBeVisible();
    await expect(getPanel(page)).toHaveCount(0);
  });
}

test("a long day scrolls inside its cell", async ({ page, master }) => {
  for (let hour = 8; hour < 20; hour += 1) {
    const time = `${String(hour).padStart(2, "0")}:00`;
    await seedAppointment(master.userId, { ...OLIA, time });
  }
  await page.goto(WEEK);

  const last = getColumn(page, "Вівторок, 12 січня").getByText("19:00");
  await expect(last).toBeAttached();
  await expect(last).not.toBeInViewport();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollTop)).toBe(0);
  await expect(getWeekTitle(page, "11–17 січня")).toBeInViewport();
});
