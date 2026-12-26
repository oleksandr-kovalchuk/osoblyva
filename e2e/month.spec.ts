import { expect, type Page } from "@playwright/test";

import { getPanel, getWeekTitle } from "./diary-locators";
import { seedAppointment, test } from "./fixtures";
import { expectNoAccessibilityViolations } from "./page-checks";

test.skip(({ isMobile }) => !isMobile, "On a computer the calendar is open in the week");

const WEEK = "/?week=2027-01-11";

function getTitle(page: Page, month: string) {
  return getPanel(page).getByRole("heading", { name: month, exact: true });
}

async function openJanuary(page: Page) {
  await page.goto(WEEK);
  await page.getByRole("button", { name: "Календар місяця: Січень 2027" }).click();
  await expect(getTitle(page, "Січень 2027")).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime("2027-01-12T10:00:00+02:00");
});

test("the month tile opens a calendar and a day opens its week", async ({ page, master }) => {
  await seedAppointment(master.userId, { date: "2027-01-26", time: "10:00", clientName: "Аня" });
  await openJanuary(page);
  await expectNoAccessibilityViolations(page);

  await getPanel(page).getByRole("button", { name: "Вівторок, 26 січня, 1 запис" }).click();

  await expect(getWeekTitle(page, "25–31 січня")).toBeVisible();
  await expect(getPanel(page)).toBeHidden();
  await page.goBack();
  await expect(getWeekTitle(page, "11–17 січня")).toBeVisible();
  await expect(getPanel(page)).toBeHidden();
});

test("arrows load another month with its counts", async ({ page, master }) => {
  for (const time of ["10:00", "12:00"]) {
    await seedAppointment(master.userId, { date: "2027-02-10", time, clientName: "Аня" });
  }
  await seedAppointment(master.userId, { date: "2028-06-13", time: "10:00", clientName: "Оля" });
  await openJanuary(page);

  await getPanel(page).getByRole("button", { name: "Наступний місяць" }).click();
  await expect(getTitle(page, "Лютий 2027")).toBeVisible();
  await expect(page).toHaveURL(`${WEEK}&month=2027-02`);
  await expect(
    getPanel(page).getByRole("button", { name: "Середа, 10 лютого, 2 записи" }),
  ).toBeVisible();
  await getPanel(page).getByRole("button", { name: "Попередній місяць" }).click();
  await expect(getTitle(page, "Січень 2027")).toBeVisible();
  await page.goBack();
  await expect(getPanel(page)).toBeHidden();
  await expect(page).toHaveURL(WEEK);

  await page.goto(`${WEEK}&month=2028-06`);
  await expect(
    getPanel(page).getByRole("button", { name: "Вівторок, 13 червня, 1 запис" }),
  ).toBeVisible();
});

test("a day's name includes its count, and today is marked", async ({ page, master }) => {
  for (const time of ["09:00", "11:00", "13:30", "16:00"]) {
    await seedAppointment(master.userId, { date: "2027-01-12", time, clientName: "Оля" });
  }
  await openJanuary(page);

  const today = getPanel(page).getByRole("button", { name: "Вівторок, 12 січня, 4 записи" });
  await expect(today).toHaveAttribute("aria-current", "date");
  await expect(
    getPanel(page).getByRole("button", { name: "Середа, 13 січня, вільний день" }),
  ).toBeVisible();
});

test("a day of the open week only closes the calendar", async ({ page, master: _master }) => {
  await openJanuary(page);
  await getPanel(page).getByRole("button", { name: "Субота, 16 січня" }).click();
  await expect(getPanel(page)).toBeHidden();
  await expect(page).toHaveURL(WEEK);

  await page.getByRole("button", { name: "Календар місяця" }).click();
  await getPanel(page).getByRole("button", { name: "Закрити календар" }).click();
  await expect(getPanel(page)).toBeHidden();
  await expect(page).toHaveURL(WEEK);
});
