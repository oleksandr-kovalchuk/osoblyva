import type { Page } from "@playwright/test";

/** The title is a pattern: П'ятниця as "П.ятниця". */
export function getDay(page: Page, title: string) {
  return page.getByRole("button", { name: new RegExp(`^${title}`) });
}

export function getColumn(page: Page, title: string) {
  return (
    page
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { name: title, exact: true }) })
      // Skips the phone's version, a hidden button
      .locator("> div")
  );
}

export function getWeekTitle(page: Page, title: string) {
  return page.getByRole("heading", { level: 1, name: title, exact: true });
}

export async function returnToApp(page: Page) {
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
}

/** Base UI's toasts are dialogs too. */
export function getPanel(page: Page) {
  return page.getByRole("dialog").and(page.locator('[data-slot="dialog-content"]'));
}

type Point = { x: number; y: number };

export async function swipe(page: Page, from: Point, to: Point) {
  const client = await page.context().newCDPSession(page);
  const steps = [
    { type: "touchStart", touchPoints: [from] },
    { type: "touchMove", touchPoints: [to] },
    { type: "touchEnd", touchPoints: [] },
  ] as const;
  for (const { type, touchPoints } of steps) {
    await client.send("Input.dispatchTouchEvent", { type, touchPoints: [...touchPoints] });
  }
}
