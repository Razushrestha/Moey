import { expect, test } from "@playwright/test";

const leadingStory = "/en/news/newsletter-june-2026-one-more-free-elephant-in-the-world";

/*
 * Content pages rendered from the seed content, with honest
 * "to be confirmed" states and working enquiry-form validation.
 */

test.describe("elephants pages", () => {
  test("lists both elephants with story and sponsor links", async ({ page }) => {
    await page.goto("/en/elephants");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Our elephants",
    );
    await expect(
      page.getByRole("heading", { name: "Lucky Kali" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Begam Kali" }),
    ).toBeVisible();
    await expect(page.getByText(/Planting Peace helped raise the funds/)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Sponsor her" }).first(),
    ).toHaveAttribute("href", /\/en\/donate\?elephant=/);
  });

  test("detail page shows story, needs and a donate CTA", async ({ page }) => {
    await page.goto("/en/elephants/lucky-kali");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Lucky Kali",
    );
    await expect(
      page.getByRole("heading", { name: "Her story" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Her needs" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Support Lucky Kali" }),
    ).toHaveAttribute("href", /\/en\/donate\?elephant=lucky-kali/);
  });

  test("Begam's page shows her arrival", async ({ page }) => {
    await page.goto("/en/elephants/begam-kali");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Begam Kali",
    );
    await expect(page.getByText(/Planting Peace helped raise the funds/)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Support Begam Kali" }),
    ).toHaveAttribute("href", /\/en\/donate\?elephant=begam-kali/);
  });
});

test.describe("campaigns pages", () => {
  test("lists the night-shelter campaign with an honest goal state", async ({
    page,
  }) => {
    await page.goto("/en/campaigns");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Campaigns",
    );
    await expect(
      page.getByRole("heading", { name: "A night shelter for Begam" }),
    ).toBeVisible();
    await expect(
      page.getByText(/to be confirmed by the association/).first(),
    ).toBeVisible();
  });

  test("detail page links to the donate flow with the designation", async ({
    page,
  }) => {
    await page.goto("/en/campaigns/night-shelter");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "A night shelter for Begam",
    );
    await expect(
      page.getByRole("link", { name: "Contribute" }),
    ).toHaveAttribute("href", /\/en\/donate\?designation=night-shelter/);
  });
});

test.describe("news page", () => {
  test("news page features a story and keeps the remaining updates accessible", async ({
    page,
    isMobile,
  }) => {
    if (isMobile) await page.setViewportSize({ width: 320, height: 740 });

    await page.goto("/en/news", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveTitle(/Sanctuary news/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "News from the sanctuary",
    );
    const decline = page.getByRole("dialog").getByRole("button", { name: "Decline" });
    await decline.click();
    const pause = page.getByRole("button", { name: "Pause photos" });
    await expect(pause).toBeInViewport({ ratio: 1 });
    await pause.click();
    await expect(page.getByRole("button", { name: "Play photos" })).toBeVisible();
    await page.getByRole("link", { name: "Browse stories" }).click();
    await expect(page).toHaveURL(/#stories$/);
    await expect(
      page.getByRole("heading", { name: "Stories and updates" }),
    ).toBeInViewport();

    const stories = page.getByRole("region", { name: "Stories and updates" });
    await expect(stories.getByRole("article")).toHaveCount(15);
    await expect(stories.getByText("Featured story", { exact: true })).toBeVisible();
    await expect(stories.locator("time")).toHaveCount(15);
    const feature = stories.getByRole("link", { name: /Newsletter June 2026/ });
    await expect(feature).toHaveAttribute("href", leadingStory);
    const cover = feature.locator("img");
    await cover.scrollIntoViewIfNeeded();
    await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(stories.getByRole("link", { name: /Protecting Lucky during the monsoon/i }))
      .toHaveAttribute("href", "/en/news/protect-lucky-from-monsoon-flooding");
    expect(await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )).toBe(false);
  });

  test("news article preserves the story, return link and donation action", async ({ page }) => {
    await page.goto(leadingStory, { waitUntil: "domcontentloaded" });
    const story = page.getByRole("article", { name: /Newsletter June 2026/ });
    await expect(story.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(story.getByText(/Planting Peace/).first()).toBeVisible();
    await expect(story.locator("time")).toHaveAttribute("datetime", /^2026-06-08/);
    await expect(story.getByRole("link", { name: "All news" }))
      .toHaveAttribute("href", "/en/news");
    await expect(story.getByRole("link", { name: "Donate" }))
      .toHaveAttribute("href", "/en/donate");
  });

  test("the archived flood appeal clearly identifies the public excerpt", async ({ page }) => {
    await page.goto("/en/news/protect-lucky-from-monsoon-flooding");
    const story = page.getByRole("article", { name: /Protecting Lucky during the monsoon/i });
    await expect(story.getByText("Only the public summary is available for this archived story.")).toBeVisible();
    await expect(story.getByText(/river levels already dangerously high/)).toBeVisible();
  });
});

test("gallery matches the full-screen heroes and supports browsing photos", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/en/gallery", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Gallery", level: 1 })).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Decline" }).click();
  const pause = page.getByRole("button", { name: "Pause photos" });
  await expect(pause).toBeInViewport({ ratio: 1 });
  await pause.click();
  await expect(page.getByRole("button", { name: "Play photos" })).toBeVisible();
  await page.getByRole("link", { name: "Browse photos" }).click();
  await expect(page).toHaveURL(/#gallery-photos$/);
  const featured = page.getByRole("region", { name: "Lucky and Begam in pictures" });
  await expect(featured.getByRole("listitem")).toHaveCount(6);
  const first = featured.getByRole("link", { name: "View photo: Down by the river" });
  await expect(first).toHaveAttribute("href", "/IMG_3740.JPG");
  await first.click();
  const viewer = page.getByRole("dialog", { name: "Photo viewer" });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByText("1 of 6")).toBeVisible();
  const image = viewer.getByRole("img", { name: /standing in the river/ });
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await viewer.getByRole("button", { name: "Next photo" }).click();
  await expect(viewer.getByText("2 of 6")).toBeVisible();
  await expect(viewer.getByText("Begam at the sanctuary", { exact: true })).toBeVisible();
  if (isMobile) {
    await viewer.getByRole("button", { name: "Close" }).click();
  } else {
    await page.keyboard.press("ArrowLeft");
    await expect(viewer.getByText("1 of 6")).toBeVisible();
    await page.keyboard.press("Escape");
  }
  await expect(viewer).toBeHidden();
  await expect(first).toBeFocused();
  await expect(featured.getByRole("link", { name: "Explore the photo archive" })).toHaveAttribute("href", "#gallery-archive");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

test("gallery displays the saved Facebook photo and its source link", async ({ page }) => {
  await page.goto("/en/gallery", { waitUntil: "domcontentloaded" });
  const archive = page.getByRole("region", { name: "Photos from Association Moey" });
  await expect(archive.getByRole("listitem")).toHaveCount(20);
  const originalPhoto = archive.locator("img").first();
  await originalPhoto.scrollIntoViewIfNeeded();
  await expect.poll(() => originalPhoto.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const credit = page.getByRole("complementary", { name: "More from Association Moey" });
  const photo = credit.getByRole("img", { name: "A person standing beside an elephant under trees" });
  await photo.scrollIntoViewIfNeeded();
  await expect(photo).toHaveAttribute("src", /facebook-association-moey\.jpg/);
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await expect(credit.getByRole("link", { name: "Facebook" }))
    .toHaveAttribute("href", "https://www.facebook.com/asso.moey/");
  await expect(credit.getByRole("link", { name: "Instagram" }))
    .toHaveAttribute("href", "https://www.instagram.com/associationmoey/");
  await expect(credit.getByRole("link", { name: "YouTube" }))
    .toHaveAttribute("href", "https://www.youtube.com/@AssociationMoeyLenaQuenard");
});

test.describe("about and impact pages", () => {
  test("about page tells the association's story and links to the elephants", async ({
    page,
    isMobile,
  }) => {
    if (isMobile) await page.setViewportSize({ width: 320, height: 740 });

    await page.goto("/en/about", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveTitle(/Our story and elephant sanctuary/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "About Association Moey",
    );
    const milestones = page.getByRole("region", {
      name: "Milestones in our history",
    });
    await expect(milestones.getByRole("listitem")).toHaveCount(3);
    await expect(milestones.getByText("2013", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Read our story" }).click();
    await expect(page).toHaveURL(/#moey-story$/);
    await expect(
      page.getByRole("heading", { name: "In memory of Moey" }),
    ).toBeInViewport();
    const story = page.getByRole("region", { name: "In memory of Moey" });
    await expect(story.getByText(/When Lena Quénard met Moey/)).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "The Sauraha sanctuary" }),
    ).toBeVisible();
    const photo = page.getByRole("img", { name: /An elephant standing in a river/ });
    await photo.scrollIntoViewIfNeeded();
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(
      page.getByRole("heading", { name: "Governance and transparency" }),
    ).toHaveCount(0);
    const founder = page.locator("details").filter({ has: page.locator("summary").filter({ hasText: "Our Founder" }) });
    await page.getByRole("dialog").getByRole("button", { name: "Decline" }).click();
    await founder.locator("summary").click();
    await expect(founder.locator("p").first()).toBeVisible();
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    await page.getByRole("link", { name: "Meet Lucky and Begam" }).click();
    await expect(page).toHaveURL(/\/en\/?#elephants-title$/, { timeout: 15_000 });
  });

  test("about page hero lets visitors stop photo motion", async ({ page, isMobile }) => {
    await page.goto("/en/about", { waitUntil: "domcontentloaded" });
    const pause = page.getByRole("button", { name: "Pause photos" });
    const play = page.getByRole("button", { name: "Play photos" });
    await expect(pause).toBeInViewport({ ratio: 1 });
    if (isMobile) {
      const donateBar = page.getByRole("complementary", { name: "Donate" });
      await expect.poll(async () => {
        const [control, bar] = await Promise.all([pause.boundingBox(), donateBar.boundingBox()]);
        return !!control && !!bar && control.y + control.height <= bar.y;
      }).toBe(true);
    }
    await pause.click();
    await expect(play).toBeVisible();
    await play.click();
    await expect(pause).toBeVisible();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(pause).toBeHidden();
  });

  test("impact page lists the association's actions", async ({ page }) => {
    await page.goto("/en/impact");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Our impact",
    );
    await expect(
      page.getByRole("heading", { name: "Foot care" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Mahout training" }),
    ).toBeVisible();
    await expect(page.getByText(/Kiran Rijal/).filter({ visible: true })).toBeVisible();
    await expect(page.getByText(/installing running water for 21/)).toBeVisible();
  });
});

test.describe("visit, volunteer and contact pages", () => {
  test("visit page is hidden and sends visitors to contact", async ({ page }) => {
    await page.goto("/en/visit");
    await expect(page).toHaveURL(/\/en\/contact$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contact");
  });

  test("volunteer page renders with an enquiry form", async ({ page, request }) => {
    await page.goto("/en/volunteer");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Volunteer",
    );
    await expect(
      page.getByRole("heading", { name: "Offer your help" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Benefits of volunteering" })).toBeVisible();
    await expect(page.getByText(/programme fees, will directly support the sanctuary/)).toBeVisible();
    await expect(page.getByText("Minimum stay: 1 week.")).toBeVisible();
    await expect(page.getByText(/300 USD per week or 1,200 USD per month/)).toBeVisible();
    const guide = page.getByRole("link", { name: "Volunteer programme (PDF)" });
    await expect(guide).toHaveAttribute("href", /^\/wordpress\/.+\.pdf$/);
    const response = await request.head((await guide.getAttribute("href"))!);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("application/pdf");
  });

  test("contact page renders", async ({ page }) => {
    await page.goto("/en/contact");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Contact",
    );
    await expect(page.getByLabel("Your name")).toBeVisible();
  });

  test("form shows an inline error for an invalid email", async ({ page }) => {
    await page.goto("/en/contact");
    await page.getByLabel("Your name").fill("Jean Dupont");
    await page.getByLabel("Your email address").fill("not-an-email");
    await page.getByLabel("Your message").fill("Hello!");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(
      page.getByRole("alert").filter({
        hasText: "Please enter a valid email address",
      }),
    ).toBeVisible();
  });

  test("form answers honestly that messaging is not connected yet", async ({
    page,
  }) => {
    await page.goto("/en/contact");
    await page.getByLabel("Your name").fill("Jean Dupont");
    await page.getByLabel("Your email address").fill("jean@example.org");
    await page.getByLabel("Your message").fill("Hello!");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText(/not enabled on this site yet/)).toBeVisible();
  });

  test("honeypot submissions are silently accepted (bot trap)", async ({
    page,
  }) => {
    await page.goto("/en/contact");
    await page.getByLabel("Your name").fill("Spam Bot");
    await page.getByLabel("Your email address").fill("bot@example.org");
    await page.getByLabel("Your message").fill("Buy my SEO services");
    await page
      .locator('input[name="website"]')
      .evaluate((el: HTMLInputElement) => {
        el.value = "https://spam.example";
      });
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText(/Your message has been sent/)).toBeVisible();
  });
});
