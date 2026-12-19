import { expect, test } from "@playwright/test";

/*
 * Donation flow: /donate form states and preselections, honest
 * "payments not configured" behaviour without Stripe keys, and the
 * thank-you page. No real payment is attempted here.
 */

test.describe("donate page", () => {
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
    await page.getByText("Give once", { exact: true }).click();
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

  test("offers PayPal and says bank details are not published yet", async ({
    page,
  }) => {
    await page.goto("/en/donate");
    await expect(
      page.getByRole("button", { name: "Pay with PayPal" }),
    ).toBeVisible();
    await expect(page.getByText(/No transfer is possible/)).toBeVisible();
    await expect(
      page.getByRole("button", { name: "I am sending this transfer" }),
    ).toHaveCount(0);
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
