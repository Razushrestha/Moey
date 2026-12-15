import { expect, test } from "@playwright/test";

test.describe("legacy URLs", () => {
  test("old French donate, contact and a dated post redirect", async ({ request }) => {
    const donate = await request.get("/fr/faire-un-don", { maxRedirects: 0 });
    expect(donate.status()).toBe(308);
    expect(donate.headers().location).toContain("/fr/donate");

    const contact = await request.get("/en/contact-us", { maxRedirects: 0 });
    expect(contact.status()).toBe(308);
    expect(contact.headers().location).toContain("/en/contact");

    const frenchPost = await request.get(
      "/2026/06/08/newsletter-juin-2026-une-elephante-libre-de-plus-dans-le-monde",
      { maxRedirects: 0 },
    );
    expect(frenchPost.status()).toBe(308);
    expect(frenchPost.headers().location).toContain("/fr/news");

    const englishPost = await request.get(
      "/2026/06/08/newsletter-june-2026-one-more-free-elephant-in-the-world",
      { maxRedirects: 0 },
    );
    expect(englishPost.status()).toBe(308);
    expect(englishPost.headers().location).toContain("/en/news");
  });
});
