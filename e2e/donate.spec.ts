import { expect, test } from "@playwright/test";

/*
 * Phase 4 donation flow: /donate form states and preselections, honest
 * "payments not configured" behaviour without Stripe keys, and the
 * thank-you page. No real payment is attempted here — that requires the
 * client's Stripe test keys (see README).
 */

test.describe("donate page (fr)", () => {
  test("renders monthly presets by default, in CHF", async ({ page }) => {
    await page.goto("/fr/donate");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Faire un don",
    );
    await expect(
      page.getByRole("radio", { name: /Don mensuel/ }),
    ).toBeChecked();
    await expect(page.getByRole("radio", { name: "15,00 CHF" })).toBeVisible();
    await expect(page.getByRole("radio", { name: "30,00 CHF" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "60,00 CHF" })).toBeVisible();
  });

  test("switches to one-off presets and other currencies", async ({ page }) => {
    await page.goto("/fr/donate");
    // The radios are visually hidden (sr-only); users click the labels.
    await page.getByText("Don unique", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "33,00 CHF" })).toBeVisible();
    await expect(page.getByRole("radio", { name: "100,00 CHF" })).toBeChecked();

    await page.getByText("EUR", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "33,00 €" })).toBeVisible();
    await page.getByText("USD", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "33,00 $US" })).toBeVisible();
  });

  test("preselects frequency and designation from the URL", async ({ page }) => {
    await page.goto("/fr/donate?frequency=once&designation=night-shelter");
    await expect(page.getByRole("radio", { name: "Don unique" })).toBeChecked();
    await expect(page.getByLabel("Affectation")).toHaveValue("night-shelter");
  });

  test("maps ?elephant= to the sponsorship designation", async ({ page }) => {
    await page.goto("/fr/donate?elephant=begam-kali");
    await expect(page.getByLabel("Affectation")).toHaveValue("begam-kali");
  });

  test("custom amount updates the submit button", async ({ page }) => {
    await page.goto("/fr/donate");
    const customAmount = page.getByRole("spinbutton", { name: "Autre montant" });
    await customAmount.click();
    await customAmount.pressSequentially("75");
    await expect(
      page.getByRole("button", { name: "Donner 75,00 CHF" }),
    ).toBeVisible();
  });

  test("shows inline errors for missing name and invalid email", async ({
    page,
  }) => {
    await page.goto("/fr/donate");
    await page.getByLabel("Votre adresse e-mail").fill("pas-un-email");
    await page.getByRole("button", { name: /Donner/ }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "indiquer votre nom" }),
    ).toBeVisible();
    await expect(
      page.getByRole("alert").filter({ hasText: "adresse e-mail valide" }),
    ).toBeVisible();
  });

  test("rejects a custom amount below the minimum, server-side", async ({
    page,
  }) => {
    await page.goto("/fr/donate");
    const customAmount = page.getByRole("spinbutton", { name: "Autre montant" });
    await customAmount.click();
    await customAmount.pressSequentially("2");
    await page.getByLabel("Votre nom").fill("Jean Dupont");
    await page.getByLabel("Votre adresse e-mail").fill("jean@example.org");
    // Below the minimum the button shows the generic label, not an amount.
    await page.getByRole("button", { name: "Faire un don" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: /au moins/ }),
    ).toBeVisible();
  });

  test("answers honestly that payments are not configured (no Stripe keys)", async ({
    page,
  }) => {
    await page.goto("/fr/donate");
    await page.getByLabel("Votre nom").fill("Jean Dupont");
    await page.getByLabel("Votre adresse e-mail").fill("jean@example.org");
    await page.getByRole("button", { name: /Donner/ }).click();
    await expect(
      page.getByText("Les paiements en ligne ne sont pas encore activés"),
    ).toBeVisible();
  });

  test("offers PayPal and says bank details are not published yet", async ({
    page,
  }) => {
    await page.goto("/fr/donate");
    await expect(
      page.getByRole("button", { name: "Payer avec PayPal" }),
    ).toBeVisible();
    await expect(page.getByText(/Aucun virement n'est possible/)).toBeVisible();
    await expect(
      page.getByRole("button", { name: "J'envoie ce virement" }),
    ).toHaveCount(0);
  });

  test("PayPal answers honestly when it is not configured", async ({ page }) => {
    await page.goto("/fr/donate");
    await page.getByLabel("Votre nom").fill("Jean Dupont");
    await page.getByLabel("Votre adresse e-mail").fill("jean@example.org");
    await page.getByRole("button", { name: "Payer avec PayPal" }).click();
    await expect(
      page.getByText("Les paiements en ligne ne sont pas encore activés"),
    ).toBeVisible();
  });

  test("shows the cancelled note after a cancelled checkout", async ({
    page,
  }) => {
    await page.goto("/fr/donate?cancelled=1");
    await expect(page.getByText(/aucun montant n'a été prélevé/)).toBeVisible();
  });
});

test.describe("donate page (en)", () => {
  test("renders in English", async ({ page }) => {
    await page.goto("/en/donate");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Donate");
    await expect(
      page.getByRole("radio", { name: /Give monthly/ }),
    ).toBeChecked();
    await expect(page.getByLabel("Designation")).toHaveValue("general");
  });
});

test.describe("thank-you page", () => {
  test("shows a generic page without a session, claiming nothing", async ({
    page,
  }) => {
    await page.goto("/fr/thank-you");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Merci !");
    await expect(page.getByText(/page Contact/).first()).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Voir nos éléphants" }),
    ).toBeVisible();
  });

  test("PayPal return does not claim the gift is recorded yet", async ({
    page,
  }) => {
    await page.goto("/fr/thank-you?paypal=accepted");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "PayPal a accepté votre paiement",
    );
    await expect(page.getByText(/reçu par e-mail/)).toBeVisible();
  });

  test("renders in English", async ({ page }) => {
    await page.goto("/en/thank-you");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Thank you!",
    );
  });
});
