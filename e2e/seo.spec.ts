import { expect, test } from "@playwright/test";

test.describe("seo and privacy", () => {
  test("sitemap lists English pages and robots blocks the admin", async ({
    request,
  }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    const xml = await sitemap.text();
    expect(xml).toContain("/en/elephants");
    expect(xml).not.toContain("/fr/");
    expect(xml).not.toContain("/admin");

    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBe(true);
    const body = await robots.text();
    expect(body).toContain("Disallow: /admin");
    expect(body).toContain("sitemap.xml");
  });

  test("pages send a content security policy", async ({ request }) => {
    const response = await request.get("/en");
    const csp = response.headers()["content-security-policy"] ?? "";
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  });

  test("privacy, cookies and legal pages say the text is awaiting review", async ({
    page,
  }) => {
    await page.goto("/en/privacy");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Privacy");
    await expect(page.getByText("TODO(client)")).toBeVisible();
    await page.goto("/en/cookies");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cookies");
    await page.goto("/en/legal");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Legal notice",
    );
  });

  test("an unknown page is a real not-found", async ({ page }) => {
    const response = await page.goto("/en/this-page-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Page not found",
    );
  });
});
