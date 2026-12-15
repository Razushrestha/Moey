import { expect, test } from "@playwright/test";

/*
 * Phase 3 pages: elephants, campaigns, news, about, impact, visit,
 * volunteer, contact — rendered from the seed content (no database yet),
 * in both locales, with honest "to be confirmed" states and working
 * enquiry-form validation.
 */

test.describe("elephants pages", () => {
  test("lists both elephants with story and sponsor links", async ({ page }) => {
    await page.goto("/fr/elephants");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Nos éléphants",
    );
    await expect(
      page.getByRole("heading", { name: "Lucky Kali" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Begam Kali" }),
    ).toBeVisible();
    await expect(page.getByText(/mars 2026/).first()).toBeVisible();
    await expect(
      page.getByRole("link", { name: "La parrainer" }).first(),
    ).toHaveAttribute("href", /\/fr\/donate\?elephant=/);
  });

  test("detail page shows story, needs and a donate CTA", async ({ page }) => {
    await page.goto("/fr/elephants/lucky-kali");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Lucky Kali",
    );
    await expect(
      page.getByRole("heading", { name: "Son histoire" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Ses besoins" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Soutenir Lucky Kali" }),
    ).toHaveAttribute("href", /\/fr\/donate\?elephant=lucky-kali/);
  });

  test("English detail page renders translated content", async ({ page }) => {
    await page.goto("/en/elephants/begam-kali");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Begam Kali",
    );
    await expect(page.getByText(/March 2026/).first()).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Support Begam Kali" }),
    ).toHaveAttribute("href", /\/en\/donate\?elephant=begam-kali/);
  });
});

test.describe("campaigns pages", () => {
  test("lists the night-shelter campaign with an honest goal state", async ({
    page,
  }) => {
    await page.goto("/fr/campaigns");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Campagnes",
    );
    await expect(
      page.getByRole("heading", { name: "Un abri de nuit pour Begam" }),
    ).toBeVisible();
    // Goal is not confirmed: no invented figure (spec §13).
    await expect(
      page.getByText(/à confirmer par l'association/).first(),
    ).toBeVisible();
  });

  test("detail page links to the donate flow with the designation", async ({
    page,
  }) => {
    await page.goto("/fr/campaigns/night-shelter");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Un abri de nuit pour Begam",
    );
    await expect(
      page.getByRole("link", { name: "Je contribue" }),
    ).toHaveAttribute("href", /\/fr\/donate\?designation=night-shelter/);
  });

  test("English campaign page renders", async ({ page }) => {
    await page.goto("/en/campaigns/night-shelter");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "A night shelter for Begam",
    );
  });
});

test.describe("news page", () => {
  test("shows an honest empty state until real articles exist", async ({
    page,
  }) => {
    await page.goto("/fr/news");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Actualités",
    );
    await expect(page.getByText(/arriveront bientôt/)).toBeVisible();
  });
});

test.describe("about and impact pages", () => {
  test("about page states the founding facts", async ({ page }) => {
    await page.goto("/fr/about");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "À propos",
    );
    await expect(page.getByText(/Lena Quénard/)).toBeVisible();
    await expect(page.getByText(/2013/).first()).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Le sanctuaire de Sauraha" }),
    ).toBeVisible();
  });

  test("English about page renders", async ({ page }) => {
    await page.goto("/en/about");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("About");
    await expect(page.getByText(/Lena Quénard/)).toBeVisible();
  });

  test("impact page lists the association's actions", async ({ page }) => {
    await page.goto("/fr/impact");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Nos actions",
    );
    await expect(
      page.getByRole("heading", { name: "Soins des pieds" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Formation des cornacs" }),
    ).toBeVisible();
  });
});

test.describe("visit, volunteer and contact pages", () => {
  test("visit page renders with an enquiry form", async ({ page }) => {
    await page.goto("/fr/visit");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Visiter le sanctuaire",
    );
    await expect(
      page.getByRole("heading", { name: "Préparer votre visite" }),
    ).toBeVisible();
    await expect(page.getByLabel("Votre nom")).toBeVisible();
    await expect(page.getByLabel("Votre message")).toBeVisible();
  });

  test("volunteer page renders with an enquiry form", async ({ page }) => {
    await page.goto("/fr/volunteer");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Devenir bénévole",
    );
    await expect(
      page.getByRole("heading", { name: "Proposer votre aide" }),
    ).toBeVisible();
  });

  test("contact page renders in both locales", async ({ page }) => {
    await page.goto("/fr/contact");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Contact",
    );
    await page.goto("/en/contact");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Contact",
    );
    await expect(page.getByLabel("Your name")).toBeVisible();
  });

  test("form shows an inline error for an invalid email", async ({ page }) => {
    await page.goto("/fr/contact");
    await page.getByLabel("Votre nom").fill("Jean Dupont");
    await page.getByLabel("Votre adresse e-mail").fill("pas-un-email");
    await page.getByLabel("Votre message").fill("Bonjour !");
    await page.getByRole("button", { name: "Envoyer" }).click();
    await expect(
      page.getByRole("alert").filter({
        hasText: "Veuillez saisir une adresse e-mail valide",
      }),
    ).toBeVisible();
  });

  test("form answers honestly that messaging is not connected yet", async ({
    page,
  }) => {
    await page.goto("/fr/contact");
    await page.getByLabel("Votre nom").fill("Jean Dupont");
    await page.getByLabel("Votre adresse e-mail").fill("jean@example.org");
    await page.getByLabel("Votre message").fill("Bonjour !");
    await page.getByRole("button", { name: "Envoyer" }).click();
    await expect(page.getByText(/pas encore activé/)).toBeVisible();
  });

  test("honeypot submissions are silently accepted (bot trap)", async ({
    page,
  }) => {
    await page.goto("/fr/contact");
    await page.getByLabel("Votre nom").fill("Spam Bot");
    await page.getByLabel("Votre adresse e-mail").fill("bot@example.org");
    await page.getByLabel("Votre message").fill("Buy my SEO services");
    // Bots fill the invisible "website" field; humans cannot see it.
    await page
      .locator('input[name="website"]')
      .evaluate((el: HTMLInputElement) => {
        el.value = "https://spam.example";
      });
    await page.getByRole("button", { name: "Envoyer" }).click();
    await expect(page.getByText(/Votre message a bien été envoyé/)).toBeVisible();
  });
});
