import { expect, test } from "@playwright/test";

test("root redirects to a locale-prefixed URL", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/(fr|en)(\/|$)/);
});

test("homepage renders in French", async ({ page }) => {
  await page.goto("/fr");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Lucky");
  await expect(page).toHaveTitle(/Association Moey/);
});

test("homepage renders in English", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Lucky");
  await expect(page).toHaveTitle(/Association Moey/);
});
