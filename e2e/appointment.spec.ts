import { expect, type Page, type Route } from "@playwright/test";
import { eq } from "drizzle-orm";

import { db } from "@/shared/db/db";
import { appointment } from "@/shared/db/schema/appointment";
import { session } from "@/shared/db/schema/auth";

import { getDay, getPanel, getWeekTitle } from "./diary-locators";
import { seedAppointment, test } from "./fixtures";
import { expectNoAccessibilityViolations } from "./page-checks";

test.skip(({ isMobile }) => !isMobile, "The desktop layout has scenarios of its own");

const WEEK = "/?week=2027-01-11";
const OLIA = {
  date: "2027-01-12",
  time: "09:00",
  clientName: "Оля Бондар",
  phone: "067 000 12 34",
};

function getForm(page: Page) {
  const dialog = getPanel(page);
  return {
    dialog,
    time: dialog.getByLabel("Час"),
    name: dialog.getByLabel("Ім'я"),
    phone: dialog.getByLabel("Телефон"),
    note: dialog.getByLabel("Нотатка"),
    add: dialog.getByRole("button", { name: "Записати" }),
    save: dialog.getByRole("button", { name: "Зберегти" }),
  };
}

async function openFreeThursday(page: Page) {
  await page.goto(WEEK);
  await getDay(page, "Четвер, 14 січня, вільний день").click();
  const form = getForm(page);
  await expect(form.dialog.getByRole("heading", { name: "Четвер, 14 січня" })).toBeVisible();
  return form;
}

async function openToEdit(page: Page, userId: string) {
  const id = await seedAppointment(userId, OLIA);
  await page.goto(`${WEEK}&edit=${id}`);
  const form = getForm(page);
  await expect(form.name).toHaveValue("Оля Бондар");
  return { ...form, id };
}

/** The hidden buttons that let a screen reader close the open suggestions. */
async function expectUkrainianCloseButtons(page: Page) {
  await expect(page.getByRole("button", { name: "Dismiss" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Закрити підказки" })).toHaveCount(2);
}

/** Runs `handle` for the first request of a Server Action; the later ones go through. */
async function interceptFirstAction(page: Page, handle: (route: Route) => Promise<void>) {
  let isFirst = true;
  await page.route("**/*", async (route) => {
    const isAction = !!route.request().headers()["next-action"];
    if (!isAction || !isFirst) return route.continue();
    isFirst = false;
    await handle(route);
  });
}

/** The server does its work, but the phone loses the connection before the answer. */
async function loseAnswer(route: Route) {
  await route.fetch();
  await route.abort("internetdisconnected");
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime("2027-01-12T10:00:00+02:00");
});

test("adds a client from a free day", async ({ page, master }) => {
  const form = await openFreeThursday(page);
  await expectNoAccessibilityViolations(page);
  await expect(form.time).toBeFocused();

  await form.time.pressSequentially("1430");
  await expect(form.time).toHaveValue("14:30");
  await form.name.fill("Оля");
  await form.add.click();

  await expect(page.getByText("Записано: Оля, чт 14 січня, 14:30")).toBeVisible();
  await expect(form.dialog).toBeHidden();
  await expect(getDay(page, "Четвер, 14 січня, 1 запис")).toContainText(/14:30\s*Оля/);
  await expect(page).toHaveURL(WEEK);
  expect(await db.$count(appointment, eq(appointment.userId, master.userId))).toBe(1);
});

test("shows an error under each required field", async ({ page, master: _master }) => {
  const form = await openFreeThursday(page);

  await form.add.click();

  await expect(form.time).toHaveAccessibleDescription("Вкажи час, наприклад 10:00");
  await expect(form.name).toHaveAccessibleDescription("Впиши ім'я");
  await form.time.fill("9");
  await expect(form.time).not.toHaveAccessibleDescription(/Вкажи/);
  await form.name.focus();
  await expect(form.time).toHaveValue("09:00");
});

test("fills the name and phone from a suggestion", async ({ page, master }) => {
  await seedAppointment(master.userId, OLIA);
  const form = await openFreeThursday(page);
  await form.time.fill("12:00");

  await form.name.pressSequentially("бон");
  const suggestion = page.getByRole("option", { name: "Оля Бондар 067 000 12 34" });
  await expect(suggestion).toBeVisible();
  await expectUkrainianCloseButtons(page);
  await page.keyboard.press("Escape");
  await expect(suggestion).toBeHidden();
  await expect(form.name).toHaveValue("бон");
  await form.name.pressSequentially("д");
  await expect(suggestion).toBeVisible();
  await expectUkrainianCloseButtons(page);
  await suggestion.click();

  await expect(form.name).toHaveValue("Оля Бондар");
  await expect(form.phone).toHaveValue("067 000 12 34");
  await form.add.click();
  await expect(getDay(page, "Четвер, 14 січня, 1 запис")).toContainText(/12:00\s*Оля Бондар/);
});

test("a suggestion can be chosen from the keyboard", async ({ page, master }) => {
  await seedAppointment(master.userId, OLIA);
  const form = await openFreeThursday(page);

  await form.name.pressSequentially("ол");
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");

  await expect(form.name).toHaveValue("Оля Бондар");
  await expect(form.phone).toHaveValue("067 000 12 34");
  await expect(form.dialog).toBeVisible();
});

test("moves an appointment to another week", async ({ page, master }) => {
  const form = await openToEdit(page, master.userId);

  await form.dialog.getByRole("button", { name: "На тиждень пізніше" }).click();
  await expect(form.dialog.getByRole("heading", { name: "Вівторок, 19 січня" })).toBeVisible();
  await form.dialog.getByRole("button", { name: "Середа, 20 січня" }).click();
  await form.save.click();

  await expect(page.getByText("Збережено: Оля Бондар, ср 20 січня, 09:00")).toBeVisible();
  await expect(getWeekTitle(page, "18–24 січня")).toBeVisible();
  await expect(getDay(page, "Середа, 20 січня, 1 запис")).toContainText("Оля Бондар");
});

test("deletes and restores an appointment", async ({ page, master }) => {
  const form = await openToEdit(page, master.userId);

  await form.dialog.getByRole("button", { name: "Видалити запис" }).click();
  await expect(page.getByText("Видалено: Оля Бондар, 09:00")).toBeVisible();
  await expect(getDay(page, "Вівторок, 12 січня, вільний день")).toBeVisible();

  await page.getByRole("button", { name: "Повернути" }).click();
  await expect(getDay(page, "Вівторок, 12 січня, 1 запис")).toContainText("Оля Бондар");
  const [restored] = await db
    .select()
    .from(appointment)
    .where(eq(appointment.userId, master.userId));
  expect(restored).toMatchObject({ ...OLIA, time: "09:00:00", note: null });
});

test("a double tap on «Записати» saves once", async ({ page, master }) => {
  const form = await openFreeThursday(page);
  await form.time.fill("10:00");
  await form.name.fill("Оля");

  await form.add.dblclick();

  await expect(getDay(page, "Четвер, 14 січня, 1 запис")).toBeVisible();
  expect(await db.$count(appointment, eq(appointment.userId, master.userId))).toBe(1);
});

test("Back with unsaved text asks before closing", async ({ page, master: _master }) => {
  const form = await openFreeThursday(page);
  await form.name.fill("Оля");
  await form.note.fill("френч");
  const question = page.getByRole("alertdialog", { name: "Закрити без збереження?" });

  await page.goBack();
  await expect(question).toBeVisible();
  await expect(question.getByRole("button", { name: "Продовжити" })).toBeFocused();
  await question.getByRole("button", { name: "Продовжити" }).click();
  await expect(question).toBeHidden();
  await expect(form.name).toHaveValue("Оля");
  await expect(form.note).toHaveValue("френч");

  await page.keyboard.press("Escape");
  await expect(question).toBeVisible();
  await question.getByRole("button", { name: "Продовжити" }).click();
  await page.goBack();
  await question.getByRole("button", { name: "Закрити" }).click();
  await expect(form.dialog).toBeHidden();
  await expect(page).toHaveURL(WEEK);
});

test("closing an untouched form does not ask", async ({ page, master: _master }) => {
  const form = await openFreeThursday(page);
  await page.goBack();
  await expect(form.dialog).toBeHidden();
  await expect(page).toHaveURL(WEEK);

  await page.getByRole("button", { name: "Записати", exact: true }).click();
  await expect(form.dialog.getByRole("heading", { name: "Вівторок, 12 січня" })).toBeVisible();
  await form.dialog.getByRole("button", { name: "Закрити" }).click();
  await expect(form.dialog).toBeHidden();
  await expect(page.getByRole("alertdialog")).toBeHidden();
  await expect(page).toHaveURL(WEEK);
});

test("keeps the text when saving fails offline", async ({ page, context, master }) => {
  const form = await openFreeThursday(page);
  await form.time.fill("10:00");
  await form.name.fill("Оля");
  await context.setOffline(true);
  await expect(page.getByText("Немає інтернету")).toBeVisible();

  await form.add.click();
  await expect(form.dialog.getByText("Не вдалося зберегти. Спробуй ще раз")).toBeVisible();
  await expect(form.name).toHaveValue("Оля");

  await context.setOffline(false);
  await expect(page.getByText("Немає інтернету")).toBeHidden();
  await form.add.click();
  await expect(page.getByText("Записано: Оля, чт 14 січня, 10:00")).toBeVisible();
  expect(await db.$count(appointment, eq(appointment.userId, master.userId))).toBe(1);
});

test("explains that the appointment was deleted elsewhere", async ({ page, master }) => {
  const form = await openToEdit(page, master.userId);
  await form.note.fill("френч");
  await db.delete(appointment).where(eq(appointment.id, form.id));

  await form.save.click();
  await expect(form.dialog.getByText("Цього запису вже немає")).toBeVisible();
  await expect(form.note).toHaveValue("френч");

  await page.goto(`${WEEK}&edit=${form.id}`);
  await expect(form.dialog.getByText("Цього запису вже немає")).toBeVisible();
  await form.dialog.getByRole("button", { name: "Закрити" }).first().click();
  await expect(form.dialog).toBeHidden();
  await expect(page).toHaveURL(WEEK);
});

test("the save button is reachable at 375×400", async ({ page, master: _master }) => {
  await page.setViewportSize({ width: 375, height: 400 });
  const form = await openFreeThursday(page);
  await form.note.fill("рядок\n".repeat(12));

  await form.dialog.hover();
  await page.mouse.wheel(0, 2000);

  await expect(form.add).toBeInViewport({ ratio: 1 });
});

test("a lost answer to a save doesn't write the client down twice", async ({ page, master }) => {
  const form = await openFreeThursday(page);
  await form.time.fill("10:00");
  await form.name.fill("Оля");
  await interceptFirstAction(page, loseAnswer);

  await form.add.click();

  await expect(page.getByText("Записано: Оля, чт 14 січня, 10:00")).toBeVisible();
  expect(await db.$count(appointment, eq(appointment.userId, master.userId))).toBe(1);
});

test("a lost answer to a deletion still offers to bring it back", async ({ page, master }) => {
  const form = await openToEdit(page, master.userId);
  await interceptFirstAction(page, loseAnswer);

  await form.dialog.getByRole("button", { name: "Видалити запис" }).click();
  await expect(page.getByText("Видалено: Оля Бондар, 09:00")).toBeVisible();
  await page.getByRole("button", { name: "Повернути" }).click();

  await expect(getDay(page, "Вівторок, 12 січня, 1 запис")).toContainText("Оля Бондар");
  const [restored] = await db
    .select()
    .from(appointment)
    .where(eq(appointment.userId, master.userId));
  expect(restored).toMatchObject({ clientName: "Оля Бондар", phone: OLIA.phone });
});

test("closing during a slow save says that it goes on", async ({ page, master: _master }) => {
  const form = await openFreeThursday(page);
  await form.time.fill("10:00");
  await form.name.fill("Оля");
  let finishSave = () => {};
  const isSaveAllowed = new Promise<void>((resolve) => {
    finishSave = resolve;
  });
  await interceptFirstAction(page, async (route) => {
    await isSaveAllowed;
    await route.continue();
  });

  await form.add.click();
  await form.dialog.getByRole("button", { name: "Закрити" }).click();
  const question = page.getByRole("alertdialog", { name: "Зміни ще зберігаються. Закрити?" });
  await expect(question).toBeVisible();
  finishSave();

  await expect(page.getByText("Записано: Оля, чт 14 січня, 10:00")).toBeVisible();
  await expect(question).toBeHidden();
  await expect(form.dialog).toBeHidden();
});

test("a save that fails after closing is reported", async ({ page, master: _master }) => {
  const form = await openFreeThursday(page);
  await form.time.fill("10:00");
  await form.name.fill("Оля");
  let failSave = () => {};
  const isFailureAllowed = new Promise<void>((resolve) => {
    failSave = resolve;
  });
  await interceptFirstAction(page, async (route) => {
    await isFailureAllowed;
    await route.fulfill({ status: 500, body: "" });
  });

  await form.add.click();
  await form.dialog.getByRole("button", { name: "Закрити" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Закрити" }).click();
  await expect(form.dialog).toBeHidden();
  failSave();

  await expect(page.getByText("Не вдалося зберегти: Оля, чт 14 січня, 10:00")).toBeVisible();
  await expect(form.dialog).toBeHidden();
});

test("typing over a time replaces it, wherever the tap lands", async ({ page, master }) => {
  const form = await openToEdit(page, master.userId);
  const box = await form.time.boundingBox();
  if (!box) throw new Error("The time field isn't on the screen");

  for (const [x, typed, expected] of [
    [3, "1130", "11:30"],
    [30, "1245", "12:45"],
    [box.width - 5, "1015", "10:15"],
  ] as const) {
    await form.time.tap({ position: { x, y: box.height / 2 } });
    await page.keyboard.type(typed);
    await expect(form.time).toHaveValue(expected);
    await form.note.tap();
  }
});

test("the keyboard's key in the name field doesn't promise the next field", async ({
  page,
  master: _master,
}) => {
  const form = await openFreeThursday(page);
  // Pressing it saves the appointment
  await expect(form.name).not.toHaveAttribute("enterkeyhint", "next");
});

for (const [ending, endSession] of [
  [
    "on the server",
    async (_page: Page, userId: string) => {
      await db.delete(session).where(eq(session.userId, userId));
    },
  ],
  ["in another tab", async (page: Page) => page.context().clearCookies()],
] as const) {
  test(`a session that ended ${ending} keeps the text and leads to sign-in`, async ({
    page,
    master,
  }) => {
    const form = await openFreeThursday(page);
    await form.time.fill("10:00");
    await form.name.fill("Оля");
    await endSession(page, master.userId);

    await form.add.click();

    await expect(form.dialog.getByText("Сеанс завершено.")).toBeVisible();
    await expect(form.name).toHaveValue("Оля");
    await expect(form.dialog.getByRole("link", { name: "Увійди ще раз" })).toHaveAttribute(
      "href",
      "/sign-in",
    );
  });
}
