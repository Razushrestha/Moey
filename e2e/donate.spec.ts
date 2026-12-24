import { expect, test } from "@playwright/test";

/*
 * Donation flow: /donate form states and preselections, honest
 * "payments not configured" behaviour without Stripe keys, and the
 * thank-you page. No real payment is attempted here.
 */

test.describe("donate page", () => {
  test("the photo hero leads straight to a readable donation form", async ({ page, isMobile }) => {
    if (isMobile) await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/en/donate", { waitUntil: "domcontentloaded" });
    const hero = page.getByRole("region", { name: "Donate", exact: true });
    await page.getByRole("dialog").getByRole("button", { name: "Decline" }).click();
    await hero.getByRole("link", { name: "Make a donation" }).click();
    await expect(page).toHaveURL(/#donation-form$/);

    const gift = page.getByRole("region", { name: "Choose your gift" });
    await expect(gift.getByRole("heading", { name: "Choose your gift" })).toBeInViewport();
    await expect(gift.getByRole("radio", { name: /Give monthly/ })).toBeChecked();
    const custom = gift.getByRole("spinbutton", { name: "Custom amount" });
    await custom.fill("42");
    await expect(gift.getByRole("button", { name: /Give CHF\s*42\.00/ })).toBeVisible();
    await expect(gift.getByRole("button", { name: "Pay with PayPal" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await gift.getByRole("link", { name: "See what your gift supports" }).click();
    await expect(page).toHaveURL(/#donation-impact$/);
    await expect(page.getByRole("heading", { name: "What your gift makes possible" })).toBeInViewport();
    await expect(page.getByRole("link", { name: "Ask about sponsorship" })).toHaveAttribute("href", "/en/contact");
  });

  test("the Donate hero cycles photos automatically without a pause button", async ({ page }) => {
    await page.goto("/en/donate");
    const hero = page.getByRole("region", { name: "Donate", exact: true });
    const track = hero.getByTestId("hero-photo-track");
    await expect(hero.getByRole("button", { name: /(?:pause|play) photos/i })).toHaveCount(0);
    await expect(track).toHaveAttribute("style", /translateX\(-50%\)/, { timeout: 4_000 });
    await expect(track).toHaveAttribute("style", /translateX\(-?0%\)/, { timeout: 3_000 });
  });

  test("the Donate hero stays still with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto("/en/donate");
    const hero = page.getByRole("region", { name: "Donate", exact: true });
    const track = hero.getByTestId("hero-photo-track");
    await expect(track).toHaveAttribute("style", /translateX\(-?0%\)/);
    await page.clock.runFor(2_500);
    await expect(track).toHaveAttribute("style", /translateX\(-?0%\)/);
  });

  test("shows sanctuary contacts and loads the location map on request", async ({ page, isMobile }) => {
    if (isMobile) await page.setViewportSize({ width: 320, height: 740 });
    const mapRequests: string[] = [];
    await page.route("https://www.google.com/maps/embed?*", async (route) => {
      mapRequests.push(route.request().url());
      await route.fulfill({
        contentType: "text/html",
        body: "<h1>Elephant Peace Sanctuary</h1>",
      });
    });

    await page.goto("/en/donate");
    const contact = page.getByRole("complementary", { name: "Contact the sanctuary" });
    const formField = page.getByRole("spinbutton", { name: "Custom amount" });
    await expect(contact.getByRole("link", { name: "980-3514837" })).toHaveAttribute("href", "tel:+9779803514837");
    await expect(contact.getByRole("link", { name: "lena@association-moey.org" })).toHaveAttribute("href", "mailto:lena@association-moey.org");
    await expect(contact.getByText("Ratnanagar, Bagmati Province 44200")).toBeVisible();
    await expect(contact.getByRole("link", { name: "Open in Google Maps" })).toHaveAttribute("href", "https://www.google.com/maps?cid=4238411093361444897");
    const contactBox = await contact.boundingBox();
    const fieldBox = await formField.boundingBox();
    if (!contactBox || !fieldBox) throw new Error("Missing Donate page layout");
    if (isMobile) {
      expect(contactBox.y).toBeGreaterThan(fieldBox.y + fieldBox.height);
    } else {
      expect(contactBox.x).toBeGreaterThan(fieldBox.x + fieldBox.width);
    }

    await expect(contact.locator("iframe")).toHaveCount(0);
    expect(mapRequests).toHaveLength(0);
    await page.getByRole("dialog").getByRole("button", { name: "Decline" }).click();
    await contact.getByRole("button", { name: "Show Google map" }).click();
    await expect(contact.frameLocator("iframe").getByRole("heading")).toHaveText("Elephant Peace Sanctuary");
    expect(mapRequests).toHaveLength(1);
    expect(new URL(mapRequests[0]).searchParams.get("pb")).toContain("0x3ad1dc6eefe24821");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await contact.getByRole("button", { name: "Hide Google map" }).click();
    await expect(contact.locator("iframe")).toHaveCount(0);
  });

  test("renders monthly presets by default, in CHF", async ({ page }) => {
    await page.goto("/en/donate");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Donate");
    await expect(
      page.getByRole("radio", { name: /Give monthly/ }),
    ).toBeChecked();
    await expect(page.getByRole("radio", { name: /CHF\s*15\.00/ })).toBeVisible();
    await expect(page.getByRole("radio", { name: /CHF\s*30\.00/ })).toBeChecked();
    await expect(page.getByRole("radio", { name: /CHF\s*60\.00/ })).toBeVisible();
    await expect(page.getByLabel("Designation")).toHaveValue("general");
  });

  test("switches to one-off presets and other currencies", async ({ page }) => {
    await page.goto("/en/donate");
    const once = page.getByRole("radio", { name: "Give once" });
    await expect(once).toBeEnabled();
    await page.getByText("Give once", { exact: true }).click();
    await expect(once).toBeChecked();
    await expect(page.getByRole("radio", { name: /CHF\s*33\.00/ })).toBeVisible();
    await expect(page.getByRole("radio", { name: /CHF\s*100\.00/ })).toBeChecked();

    await page.getByText("EUR", { exact: true }).click();
    await expect(page.getByRole("radio", { name: /€33\.00/ })).toBeVisible();
    await page.getByText("USD", { exact: true }).click();
    await expect(page.getByRole("radio", { name: /\$33\.00/ })).toBeVisible();
  });

  test("preselects frequency and designation from the URL", async ({ page }) => {
    await page.goto("/en/donate?frequency=once&designation=night-shelter");
    await expect(page.getByRole("radio", { name: "Give once" })).toBeChecked();
    await expect(page.getByLabel("Designation")).toHaveValue("night-shelter");
  });

  test("maps ?elephant= to the sponsorship designation", async ({ page }) => {
    await page.goto("/en/donate?elephant=begam-kali");
    await expect(page.getByLabel("Designation")).toHaveValue("begam-kali");
  });

  test("custom amount updates the submit button", async ({ page }) => {
    await page.goto("/en/donate");
    const customAmount = page.getByRole("spinbutton", { name: "Custom amount" });
    await customAmount.click();
    await customAmount.pressSequentially("75");
    await expect(
      page.getByRole("button", { name: /Give CHF\s*75\.00/ }),
    ).toBeVisible();
  });

  test("shows inline errors for missing name and invalid email", async ({
    page,
  }) => {
    await page.goto("/en/donate");
    await page.getByLabel("Your email address").fill("not-an-email");
    await page.getByRole("button", { name: /Give/ }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Please enter your name" }),
    ).toBeVisible();
    await expect(
      page.getByRole("alert").filter({ hasText: "valid email address" }),
    ).toBeVisible();
  });

  test("rejects a custom amount below the minimum, server-side", async ({
    page,
  }) => {
    await page.goto("/en/donate");
    const customAmount = page.getByRole("spinbutton", { name: "Custom amount" });
    await customAmount.click();
    await customAmount.pressSequentially("2");
    await page.getByLabel("Your name").fill("Jean Dupont");
    await page.getByLabel("Your email address").fill("jean@example.org");
    await page.getByRole("button", { name: "Donate" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: /at least/ }),
    ).toBeVisible();
  });

  test("answers honestly that payments are not configured (no Stripe keys)", async ({
    page,
  }) => {
    await page.goto("/en/donate");
    await page.getByLabel("Your name").fill("Jean Dupont");
    await page.getByLabel("Your email address").fill("jean@example.org");
    await page.getByRole("button", { name: /Give/ }).click();
    await expect(
      page.getByText("Online payments are not enabled yet"),
    ).toBeVisible();
  });

  test("shows the shared bank details and separates domestic and international instructions", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/en/donate");
    await expect(page.getByRole("button", { name: "Pay with PayPal" })).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Decline" }).click();
    await page.getByRole("link", { name: "PayPal, TWINT and bank transfer" }).click();
    await expect(page).toHaveURL(/#other-ways-to-give$/);

    const bank = page.getByRole("region", { name: "Bank transfer", exact: true });
    await expect(bank.getByText("Association Moey", { exact: true })).toBeVisible();
    await expect(bank.getByText("Rue de la Sagne 21 1347 Le Sentier Switzerland")).toBeVisible();
    await expect(bank.getByText("PostFinance SA", { exact: true })).toBeVisible();
    await expect(bank.getByText("Mingerstrasse 20 3030 Bern Switzerland")).toBeVisible();
    await expect(bank.getByText("14-90985-7", { exact: true })).toBeVisible();
    await expect(bank.getByText("CH30 0900 0000 1409 0985 7", { exact: true })).toBeVisible();
    await expect(bank.getByRole("region", { name: "From Switzerland" }).getByText("POFICHBEXXX")).toHaveCount(0);
    await expect(bank.getByRole("region", { name: "From abroad" }).getByText("POFICHBEXXX")).toBeVisible();
    await bank.getByRole("button", { name: "Copy IBAN" }).click();
    await expect(bank.getByRole("status")).toHaveText("IBAN copied.");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("CH3009000000140909857");
  });

  test("PayPal and TWINT buttons open a zoomed QR", async ({ page, isMobile }) => {
    if (isMobile) await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/en/donate");
    const paypal = page.getByRole("region", { name: "PayPal", exact: true });
    const twint = page.getByRole("region", { name: "TWINT", exact: true });
    await expect(paypal.getByRole("img", { name: /donation QR code for Association Moey/ })).toHaveCount(0);
    await expect(twint.getByRole("img", { name: /donation QR code for Association Moey/ })).toHaveCount(0);
    await expect(twint.getByText("Switzerland only")).toBeVisible();

    await paypal.getByRole("button", { name: "PayPal", exact: true }).click();
    const paypalDialog = page.getByRole("dialog", { name: "PayPal" });
    const paypalQr = paypalDialog.getByRole("img", { name: "PayPal donation QR code for Association Moey" });
    await expect(paypalDialog).toBeVisible();
    await expect.poll(() => paypalQr.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(paypalDialog.getByRole("link", { name: "Open PayPal" })).toHaveAttribute("href", /^https:\/\/www\.paypal\.com\/qrcodes\/managed\//);
    await paypalDialog.getByRole("button", { name: "Close" }).click();
    await expect(paypalDialog).toBeHidden();

    await twint.getByRole("button", { name: "TWINT", exact: true }).click();
    const twintDialog = page.getByRole("dialog", { name: "TWINT" });
    const twintQr = twintDialog.getByRole("img", { name: "TWINT donation QR code for Association Moey" });
    await expect(twintDialog).toBeVisible();
    await expect.poll(() => twintQr.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await twintDialog.getByRole("button", { name: "Close" }).click();
    await expect(twintDialog).toBeHidden();

    const paypalBox = await paypal.boundingBox();
    const twintBox = await twint.boundingBox();
    if (!paypalBox || !twintBox) throw new Error("Missing donation card layout");

    expect(twintBox.height).toBeCloseTo(paypalBox.height, 0);
    expect(twintBox.width).toBeCloseTo(paypalBox.width, 0);
    if (isMobile) {
      expect(twintBox.x).toBeCloseTo(paypalBox.x);
      expect(twintBox.y).toBeGreaterThan(paypalBox.y + paypalBox.height);
    } else {
      expect(twintBox.y).toBeCloseTo(paypalBox.y);
      expect(twintBox.x).toBeGreaterThan(paypalBox.x + paypalBox.width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });

  test("PayPal answers honestly when it is not configured", async ({ page }) => {
    await page.goto("/en/donate");
    await page.getByLabel("Your name").fill("Jean Dupont");
    await page.getByLabel("Your email address").fill("jean@example.org");
    await page.getByRole("button", { name: "Pay with PayPal" }).click();
    await expect(
      page.getByText("Online payments are not enabled yet"),
    ).toBeVisible();
  });

  test("shows the cancelled note after a cancelled checkout", async ({
    page,
  }) => {
    await page.goto("/en/donate?cancelled=1");
    await expect(page.getByText(/no amount was charged/)).toBeVisible();
  });
});

test.describe("thank-you page", () => {
  test("shows a generic page without a session, claiming nothing", async ({
    page,
  }) => {
    await page.goto("/en/thank-you");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Thank you!",
    );
    await expect(page.getByText(/Contact page/).first()).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Meet our elephants" }),
    ).toBeVisible();
  });

  test("PayPal return does not claim the gift is recorded yet", async ({
    page,
  }) => {
    await page.goto("/en/thank-you?paypal=accepted");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "PayPal accepted your payment",
    );
    await expect(page.getByText(/email receipt/)).toBeVisible();
  });
});
