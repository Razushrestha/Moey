import { expect, test } from "@playwright/test";

test.describe("seo and privacy", () => {
  test("sitemap lists English pages and robots blocks the admin", async ({
    request,
  }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    const xml = await sitemap.text();
    expect(xml).not.toContain("/en/elephants");
    expect(xml).toContain("/en/education");
    expect(xml).toContain("/en/news");
    expect(xml).not.toContain("/fr/");
    expect(xml).not.toContain("/admin");
    expect(xml).not.toContain("/en/visit");

    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBe(true);
    const body = await robots.text();
    expect(body).toContain("Disallow: /admin");
    expect(body).toContain("sitemap.xml");

    const llms = await request.get("/llms.txt");
    expect(llms.ok()).toBe(true);
    const llmsBody = await llms.text();
    expect(llmsBody).toContain("Association Moey");
    expect(llmsBody).toContain("/en/news");
  });

  test("home and news expose structured data for search and answer engines", async ({
    page,
    request,
  }) => {
    await page.goto("/en");
    const homeLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(homeLd.join("\n")).toContain("FAQPage");
    expect(homeLd.join("\n")).toContain("NGO");

    const sitemap = await request.get("/sitemap.xml");
    const xml = await sitemap.text();
    const newsMatch = xml.match(/\/en\/news\/([^<]+)/);
    expect(newsMatch?.[1]).toBeTruthy();
    await page.goto(`/en/news/${newsMatch![1]}`);
    const articleLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(articleLd.join("\n")).toContain("NewsArticle");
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
