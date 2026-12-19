import { expect, test } from "@playwright/test";

test("root redirects to the English site", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en(\/|$)/);
});

test("homepage renders in English", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Lucky");
  await expect(page).toHaveTitle(/Association Moey/);
});

test("an old French URL redirects to English", async ({ page }) => {
  await page.goto("/fr");
  await expect(page).toHaveURL(/\/en(\/|$)/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Lucky and Begam are off their chains",
  );
});
