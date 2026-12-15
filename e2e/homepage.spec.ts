import { expect, test } from "@playwright/test";

test.describe("homepage content (fr)", () => {
  test("renders every homepage section", async ({ page }) => {
    await page.goto("/fr");

    // Hero: headline + both give actions
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      /Lucky et Begam ne sont plus enchaînées/,
    );
    await expect(
      page.getByRole("link", { name: "Don mensuel" }),
    ).toHaveAttribute("href", /\/fr\/donate\?frequency=monthly/);
    await expect(page.getByRole("link", { name: "Don unique" })).toHaveAttribute(
      "href",
      /\/fr\/donate\?frequency=once/,
    );

    // All section headings present
    const headings = [
      "Une journée au sanctuaire",
      "Nos éléphants",
      "Un abri de nuit pour Begam",
      "Ce que votre don rend possible",
      "Reconnue et soutenue",
      "Actualités",
      "Restons en contact",
    ];
    for (const name of headings) {
      await expect(
        page.getByRole("heading", { name, exact: false }).first(),
      ).toBeVisible();
    }

    // Spec facts: Begam arrived in March 2026 and has no teeth
    await expect(page.getByText(/mars 2026/).first()).toBeVisible();
    await expect(page.getByText(/plus de dents/).first()).toBeVisible();
  });

  test("day timeline moments lead to ways to give", async ({ page }) => {
    await page.goto("/fr");
    await expect(
      page.getByRole("link", { name: /Nourrir un éléphant/ }),
    ).toHaveAttribute("href", /designation=feed-day/);
    await expect(
      page.getByRole("link", { name: /Contribuer aux soins vétérinaires/ }),
    ).toHaveAttribute("href", /designation=vet-care/);
    await expect(
      page.getByRole("link", { name: /Devenir Gardien/ }),
    ).toHaveAttribute("href", /frequency=monthly/);
    await expect(
      page.getByRole("link", { name: /Financer l'abri de nuit/ }),
    ).toHaveAttribute("href", /designation=night-shelter/);
  });

  test("header always shows Donate; language switch keeps the page", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/fr");
    await expect(
      page.getByRole("banner").getByRole("link", { name: "Faire un don" }),
    ).toBeVisible();

    if (isMobile) {
      // On mobile the language switch lives inside the <details> menu;
      // Chromium exposes <summary> without a button role, so target its label.
      await page.locator('summary[aria-label="Ouvrir le menu"]').click();
    }
    await page.getByRole("banner").getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/\/en/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      /Lucky and Begam are off their chains/,
    );
  });

  test("newsletter form validates and answers honestly (stub)", async ({
    page,
  }) => {
    await page.goto("/fr");
    await page.getByLabel("Adresse e-mail").fill("marie@example.org");
    await page.getByRole("button", { name: "S'inscrire" }).click();
    await expect(page.locator("#newsletter-status")).toContainText(
      "newsletter sera activée prochainement",
    );
  });
});

test.describe("homepage content (en)", () => {
  test("renders hero and sections in English", async ({ page }) => {
    await page.goto("/en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      /Lucky and Begam are off their chains\. Help keep them that way\./,
    );
    await expect(
      page.getByRole("heading", { name: "A day at the sanctuary" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "What your gift makes possible" }),
    ).toBeVisible();
    await expect(page.getByText(/March 2026/).first()).toBeVisible();
  });
});

test.describe("mobile sticky donate bar (spec §4)", () => {
  test("visible on mobile, hidden on desktop", async ({ page, isMobile }) => {
    await page.goto("/fr");
    const bar = page.getByRole("complementary");
    if (isMobile) {
      await expect(bar).toBeVisible();
      await expect(
        bar.getByRole("link", { name: "Faire un don" }),
      ).toHaveAttribute("href", /\/fr\/donate/);
    } else {
      await expect(bar).toBeHidden();
    }
  });
});
