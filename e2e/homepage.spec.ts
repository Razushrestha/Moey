import { expect, test } from "@playwright/test";

test.describe("homepage content", () => {
  test("renders every homepage section", async ({ page }) => {
    await page.goto("/en");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      /Lucky and Begam are off their chains\. Help keep them that way\./,
    );
    await expect(
      page.getByRole("link", { name: "Give monthly" }),
    ).toHaveAttribute("href", /\/en\/donate\?frequency=monthly/);
    await expect(page.getByRole("link", { name: "Give once" })).toHaveAttribute(
      "href",
      /\/en\/donate\?frequency=once/,
    );

    const headings = [
      "A day at the sanctuary",
      "Our elephants",
      "A night shelter for Begam",
      "What your gift makes possible",
      "Recognised and supported",
      "Stay in touch",
    ];
    for (const name of headings) {
      await expect(
        page.getByRole("heading", { name, exact: false }).first(),
      ).toBeVisible();
    }

    await expect(page.getByText(/Since arriving in 2026/)).toBeVisible();
    await expect(page.getByText(/no teeth/).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Français" })).toHaveCount(0);
  });

  test("day timeline moments lead to ways to give", async ({ page }) => {
    await page.goto("/en");
    await expect(
      page.getByRole("link", { name: /Feed one elephant for a day/ }),
    ).toHaveAttribute("href", /designation=feed-day/);
    await expect(
      page.getByRole("link", { name: /Contribute to veterinary care/ }),
    ).toHaveAttribute("href", /designation=vet-care/);
    await expect(
      page.getByRole("link", { name: /Become a monthly Guardian/ }),
    ).toHaveAttribute("href", /frequency=monthly/);
    await expect(
      page.getByRole("link", { name: /Fund Begam's night shelter/ }),
    ).toHaveAttribute("href", /designation=night-shelter/);
  });

  test("hero controls stay usable without horizontal overflow", async ({
    page,
    isMobile,
  }) => {
    if (isMobile) await page.setViewportSize({ width: 320, height: 740 });

    await page.goto("/en", { waitUntil: "domcontentloaded" });
    const decline = page.getByRole("button", { name: "Decline", exact: true });
    const pause = page.getByRole("button", { name: "Pause photos" });
    await expect(pause).toBeEnabled();
    if (await decline.isVisible()) await decline.click();
    await expect(pause).toBeInViewport({ ratio: 1 });
    if (isMobile) {
      const bar = page.getByRole("complementary", { name: "Donate" });
      await expect.poll(async () => {
        const [control, donate] = await Promise.all([
          pause.boundingBox(),
          bar.boundingBox(),
        ]);
        return !!control && !!donate && control.y + control.height <= donate.y;
      }).toBe(true);
    }

    await pause.click();
    await expect(page.getByRole("button", { name: "Play photos" })).toBeVisible();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.getByRole("button", { name: "Play photos" })).toBeHidden();
    expect(await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )).toBe(false);
  });

  test("keeps the sanctuary photos and shelter campaign actions", async ({ page }) => {
    await page.goto("/en", { waitUntil: "domcontentloaded" });
    const timeline = page.getByRole("region", { name: "A day at the sanctuary" });
    await expect(timeline.getByRole("img")).toHaveCount(4);
    const campaign = page.getByRole("region", { name: "A night shelter for Begam" });
    const photo = campaign.getByRole("img", { name: "Begam standing near her shelter site" });
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(campaign.getByRole("link", { name: "Give to the shelter" }))
      .toHaveAttribute("href", /\/en\/donate\?designation=night-shelter$/);
    await expect(campaign.getByRole("link", { name: "Campaign details" }))
      .toHaveAttribute("href", "/en/campaigns/night-shelter");
    await expect(page.getByText("TODO(client)", { exact: false })).toHaveCount(0);
  });

  test("header centers desktop navigation and keeps Donate visible", async ({ page, isMobile }) => {
    await page.goto("/en");
    const header = page.getByRole("banner");
    const navigation = header.getByRole("navigation", { name: "Primary navigation" });
    const donate = header.getByRole("link", { name: "Donate" });
    await expect(donate).toBeVisible();

    if (isMobile) {
      await expect(navigation).toBeHidden();
      await header.getByLabel("Open menu").click();
      await expect(navigation.getByRole("link", { name: "News" })).toBeVisible();
      await expect(navigation.getByRole("link", { name: "Volunteer" })).toBeVisible();
      await expect(donate).toBeVisible();
      return;
    }

    for (const width of [768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(navigation.getByRole("link")).toHaveText(["Home", "About", "Gallery", "News", "Volunteer"]);
      await expect.poll(async () => {
        const [headerBox, navBox] = await Promise.all([header.boundingBox(), navigation.boundingBox()]);
        if (!headerBox || !navBox) return Infinity;
        return Math.abs((navBox.x + navBox.width / 2) - (headerBox.x + headerBox.width / 2));
      }).toBeLessThan(1);
      await expect(donate).toBeVisible();
    }
  });

  test("newsletter form validates and answers honestly (stub)", async ({
    page,
  }) => {
    await page.goto("/en", { waitUntil: "domcontentloaded" });
    const decline = page.getByRole("dialog").getByRole("button", { name: "Decline" });
    await decline.click();
    await expect(decline).toBeHidden();
    await page.getByLabel("Email address").fill("marie@example.org");
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(page.locator("#newsletter-status")).toContainText(
      "Newsletter signup will be enabled soon",
    );
  });
});

test.describe("mobile sticky donate bar (spec §4)", () => {
  test("visible on mobile, hidden on desktop", async ({ page, isMobile }) => {
    await page.goto("/en");
    const bar = page.getByRole("complementary");
    if (isMobile) {
      await expect(bar).toBeVisible();
      await expect(
        bar.getByRole("link", { name: "Donate" }),
      ).toHaveAttribute("href", /\/en\/donate/);
    } else {
      await expect(bar).toBeHidden();
    }
  });
});
