import { expect, test } from "@playwright/test";

test.describe("admin", () => {
  test("login page is not locale-prefixed and does not claim access", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Connexion");
    await expect(page.getByLabel("Adresse e-mail")).toBeVisible();
  });

  test("the back office redirects anonymous visitors to login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("refuses an address that is not on the allowlist", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Adresse e-mail").fill("stranger@example.org");
    await page.getByRole("button", { name: "Recevoir le lien" }).click();
    await expect(page.getByText(/n'est pas autorisée|n'est pas disponible/)).toBeVisible();
  });
});
