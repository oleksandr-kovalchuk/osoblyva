import { randomUUID } from "node:crypto";

import { expect, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";

import { replacePassword } from "@/shared/auth/replace-password";
import { db } from "@/shared/db/db";
import { appointment } from "@/shared/db/schema/appointment";
import { session, user } from "@/shared/db/schema/auth";
import { PASSWORD } from "@/shared/testing/auth-requests";

import { seedAppointment, test } from "./fixtures";
import { expectInitialJsWithinBudget, expectNoAccessibilityViolations } from "./page-checks";

async function fillCredentials(page: Page, email: string, password: string) {
  // Next keeps the previous page, hidden
  await page.getByLabel("Пошта").filter({ visible: true }).fill(email);
  await page.getByLabel("Пароль", { exact: true }).filter({ visible: true }).fill(password);
}

async function signIn(page: Page, email: string, password: string) {
  await fillCredentials(page, email, password);
  await page.getByRole("button", { name: "Увійти" }).click();
}

test("signs up, signs in and signs out", async ({ page }) => {
  const email = `${randomUUID()}@example.com`;
  await page.goto("/");
  await expect(page).toHaveURL("/sign-in");

  await page.getByRole("link", { name: "Зареєструватися" }).click();
  await expect(page).toHaveURL("/sign-up");
  await fillCredentials(page, email, PASSWORD);
  await page.getByRole("button", { name: "Зареєструватися" }).click();

  await expect(page.getByText("Готово. Тепер увійди.")).toBeVisible();
  await expect(page).toHaveURL(/\/sign-in/);
  await signIn(page, email, PASSWORD);
  await expect(page).toHaveURL("/");

  await page.getByRole("link", { name: "Акаунт" }).click();
  await expect(page.getByText(email)).toBeVisible();
  await page.getByRole("button", { name: "Вийти" }).click();
  await expect(page).toHaveURL("/sign-in");
  await page.goto("/");
  await expect(page).toHaveURL("/sign-in");
});

test("signs in with a replaced password", async ({ page, master }) => {
  await page.goto("/account");
  await expect(page.getByText(master.email)).toBeVisible();

  await replacePassword(master.email, "a-new-password");

  await page.goto("/account");
  await expect(page).toHaveURL("/sign-in");
  await signIn(page, master.email, "a-new-password");
  await expect(page).toHaveURL("/");
});

test("shows one message for a wrong email or password", async ({ page, master }) => {
  const message = page.getByText("Пошта або пароль не підходять");
  await page.goto("/sign-in");

  await signIn(page, master.email, "wrong-password");
  await expect(message).toBeVisible();

  await page.reload();
  await expect(message).toBeHidden();
  await signIn(page, `${randomUUID()}@example.com`, master.password);
  await expect(message).toBeVisible();
});

test("deletes the account after asking for the password", async ({ page, master }) => {
  await seedAppointment(master.userId, { date: "2027-01-12", time: "10:00", clientName: "Оля" });
  await page.goto("/account");
  await page.getByRole("button", { name: "Видалити акаунт" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog.getByText("Усі записи зникнуть назавжди")).toBeVisible();
  await expectNoAccessibilityViolations(page);

  await dialog.getByLabel("Пароль", { exact: true }).fill("wrong-password");
  await dialog.getByRole("button", { name: "Видалити назавжди" }).click();
  await expect(dialog.getByLabel("Пароль", { exact: true })).toHaveAccessibleDescription(
    "Пароль не підходить",
  );
  expect(await db.$count(user, eq(user.id, master.userId))).toBe(1);

  await dialog.getByLabel("Пароль", { exact: true }).fill(master.password);
  await dialog.getByRole("button", { name: "Видалити назавжди" }).click();
  await expect(page).toHaveURL("/sign-in");
  expect(await db.$count(user, eq(user.id, master.userId))).toBe(0);
  expect(await db.$count(appointment, eq(appointment.userId, master.userId))).toBe(0);
});

test("a move to another page takes the keyboard focus to its content", async ({
  page,
  master: _master,
}) => {
  const content = page.getByRole("main");
  await page.goto("/");
  await expect(content).toBeVisible();
  // The first page keeps its start, so Tab reaches the skip link
  await expect(content).not.toBeFocused();

  await page.getByRole("link", { name: "Акаунт" }).click();
  await expect(page).toHaveURL("/account");
  await expect(content).toBeFocused();

  await page.getByRole("link", { name: "До записів" }).click();
  await expect(page).toHaveURL("/");
  await expect(content).toBeFocused();

  await page.goBack();
  await expect(page).toHaveURL("/account");
  await expect(content).toBeFocused();
});

for (const { path, button } of [
  { path: "/sign-in", button: "Увійти" },
  { path: "/sign-up", button: "Зареєструватися" },
]) {
  test(`${path} waits for the page's code and keeps what is typed before it`, async ({ page }) => {
    const code = Promise.withResolvers<void>();
    await page.route("**/_next/static/**/*.js", async (route) => {
      await code.promise;
      await route.continue();
    });
    await page.goto(path, { waitUntil: "commit" });
    const submit = page.getByRole("button", { name: button });
    const password = page.getByLabel("Пароль", { exact: true });

    await fillCredentials(page, "olia@example.com", PASSWORD);
    await expect(submit).toBeDisabled();
    await password.press("Enter");
    code.resolve();

    await expect(submit).toBeEnabled();
    await expect(page.getByLabel("Пошта")).toHaveValue("olia@example.com");
    await expect(password).toHaveValue(PASSWORD);
  });

  test(`${path} sent by a password manager too early keeps the password out of the address`, async ({
    page,
  }) => {
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto(path);

    await fillCredentials(page, "olia@example.com", PASSWORD);
    const sent = page.waitForRequest((request) => request.isNavigationRequest());
    await page.locator("form").evaluate((form: HTMLFormElement) => form.requestSubmit());

    expect((await sent).url()).not.toContain(PASSWORD);
  });
}

test("an expired session cookie does not cause a redirect loop", async ({ page, master }) => {
  await db.delete(session).where(eq(session.userId, master.userId));

  await page.goto("/");
  await expect(page).toHaveURL("/sign-in");
  await signIn(page, master.email, master.password);
  await expect(page).toHaveURL("/");
});

test("opening the app extends the sign-in", async ({ page, context, master }) => {
  const DAY_MS = 24 * 60 * 60 * 1000;
  // Signed in 30 days ago
  await db
    .update(session)
    .set({ expiresAt: new Date(Date.now() + 60 * DAY_MS) })
    .where(eq(session.userId, master.userId));

  await page.goto("/");

  await expect
    .poll(async () => {
      const cookie = (await context.cookies()).find(({ name }) => name.includes("session_token"));
      return Math.round(((cookie?.expires ?? 0) * 1000 - Date.now()) / DAY_MS);
    })
    .toBe(90);
});

for (const path of ["/sign-in", "/sign-up"]) {
  test(`${path} is accessible and within the JS budget`, async ({ page }) => {
    await expectInitialJsWithinBudget(page, path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });
}

test("/account is accessible and within the JS budget", async ({ page, master }) => {
  await expectInitialJsWithinBudget(page, "/account");
  await expect(page.getByText(master.email)).toBeVisible();
  await expectNoAccessibilityViolations(page);
});
