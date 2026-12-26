import { expect } from "@playwright/test";

import { seedAppointment, test } from "./fixtures";
import { expectInitialJsWithinBudget, expectNoAccessibilityViolations } from "./page-checks";

test("the home page is accessible and within the JS budget", async ({ page, master }) => {
  await seedAppointment(master.userId, { date: "2027-01-12", time: "10:00", clientName: "Оля" });

  await expectInitialJsWithinBudget(page, "/");
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectNoAccessibilityViolations(page);
});
