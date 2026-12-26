import { randomUUID } from "node:crypto";

import { expect } from "@playwright/test";

import { PASSWORD } from "@/shared/testing/auth-requests";

import { getColumn, getDay, getPanel, getWeekTitle } from "./diary-locators";
import { test } from "./fixtures";

test("the whole journey works on phone and desktop", async ({ page, isMobile }) => {
  const email = `${randomUUID()}@example.com`;
  const form = getPanel(page);
  await page.clock.setFixedTime("2027-01-12T10:00:00+02:00");

  await test.step("sign up and sign in", async () => {
    await page.goto("/sign-up");
    await page.getByLabel("Пошта").fill(email);
    await page.getByLabel("Пароль", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Зареєструватися" }).click();
    await expect(page).toHaveURL(/\/sign-in/);
    // Visible only: Next keeps the page it navigated from, hidden
    await page.getByLabel("Пошта").filter({ visible: true }).fill(email);
    await page.getByLabel("Пароль", { exact: true }).filter({ visible: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Увійти" }).click();
    await expect(getWeekTitle(page, "11–17 січня")).toBeVisible();
  });

  await test.step("write a new client down", async () => {
    await page.getByRole("button", { name: "Записати", exact: true }).click();
    await form.getByLabel("Час").fill("10");
    await form.getByLabel("Ім'я").fill("Оля Бондар");
    await form.getByLabel("Телефон").fill("067 000 12 34");
    await form.getByLabel("Нотатка").fill("манікюр, гель");
    await form.getByRole("button", { name: "Записати" }).click();
    await expect(page.getByText("Записано: Оля Бондар, вт 12 січня, 10:00")).toBeVisible();
    await expect(form).toBeHidden();
  });

  await test.step("write the same client down from a suggestion", async () => {
    await page.getByRole("button", { name: "Записати", exact: true }).click();
    await form.getByRole("button", { name: "Четвер, 14 січня" }).click();
    await form.getByLabel("Час").fill("1430");
    await form.getByLabel("Ім'я").pressSequentially("ол");
    await page.getByRole("option", { name: "Оля Бондар 067 000 12 34" }).click();
    await form.getByRole("button", { name: "Записати" }).click();
    await expect(page.getByText("Записано: Оля Бондар, чт 14 січня, 14:30")).toBeVisible();
    await expect(form).toBeHidden();
  });

  const tuesday = isMobile ? form : getColumn(page, "Вівторок, 12 січня");
  await test.step("see the phone and the note", async () => {
    if (isMobile) await getDay(page, "Вівторок, 12 січня, 1 запис").click();
    await expect(tuesday.getByText("067 000 12 34")).toBeVisible();
    await expect(tuesday.getByText("манікюр, гель")).toBeVisible();
  });

  const nextTuesday = isMobile ? form : getColumn(page, "Вівторок, 19 січня");
  await test.step("move the appointment to another week", async () => {
    await tuesday.getByRole("button", { name: /Оля Бондар/ }).click();
    await form.getByRole("button", { name: "На тиждень пізніше" }).click();
    await form.getByRole("button", { name: "Зберегти" }).click();
    await expect(page.locator("h1:visible")).toHaveText("18–24 січня");
    await expect(nextTuesday.getByText("манікюр, гель")).toBeVisible();
  });

  await test.step("delete it and bring it back", async () => {
    await nextTuesday.getByRole("button", { name: /Оля Бондар/ }).click();
    await form.getByRole("button", { name: "Видалити запис" }).click();
    await expect(nextTuesday.getByText("манікюр, гель")).toBeHidden();
    await page.getByRole("button", { name: "Повернути" }).click();
    await expect(nextTuesday.getByText("манікюр, гель")).toBeVisible();
    await expect(nextTuesday.getByText("067 000 12 34")).toBeVisible();
  });
});
