import { describe, expect, it } from "vitest";
import {
  fetchBankDetails,
  fetchCampaignBySlug,
  fetchCampaigns,
  fetchContactSettings,
  fetchElephantBySlug,
  fetchElephants,
  fetchPostBySlug,
  fetchPublishedPosts,
  hasDatabase,
  saveEnquiryRecord,
} from "@/lib/data/queries";
import { resolveBankDetails } from "@/lib/donations/bank-details";

/*
 * Seed fallback (no MONGODB_URI in the test environment): the data layer
 * must serve the spec's seed content so the site is fully reviewable
 * before the database exists. Drafts are hidden, slugs resolve, and
 * saving an enquiry reports "no-db" instead of faking success.
 */

describe("data layer without MONGODB_URI (seed fallback)", () => {
  it("reports that no database is configured", () => {
    expect(hasDatabase()).toBe(false);
  });

  it("lists the two seed elephants in display order", async () => {
    const elephants = await fetchElephants();
    expect(elephants.map((elephant) => elephant.slug)).toEqual([
      "lucky-kali",
      "begam-kali",
    ]);
  });

  it("resolves an elephant by slug and returns null for unknown slugs", async () => {
    const begam = await fetchElephantBySlug("begam-kali");
    expect(begam?.name).toBe("Begam Kali");
    expect(begam?.story.en).toContain("Planting Peace helped raise the funds");
    await expect(fetchElephantBySlug("dumbo")).resolves.toBeNull();
  });

  it("lists the active night-shelter campaign with an unconfirmed goal", async () => {
    const campaigns = await fetchCampaigns();
    expect(campaigns).toHaveLength(1);
    expect(campaigns[0].slug).toBe("night-shelter");
    expect(campaigns[0].status).toBe("active");
    // Goal not confirmed: 0 means "to be confirmed", never an invented figure.
    expect(campaigns[0].goalMinor).toBe(0);
  });

  it("resolves the campaign by slug and returns null for unknown slugs", async () => {
    const campaign = await fetchCampaignBySlug("night-shelter");
    expect(campaign?.title.en).toBe("A night shelter for Begam");
    await expect(fetchCampaignBySlug("unknown")).resolves.toBeNull();
  });

  it("serves the official News archive, newest first", async () => {
    const posts = await fetchPublishedPosts();
    expect(posts).toHaveLength(15);
    expect(posts[0].slug).toBe("newsletter-june-2026-one-more-free-elephant-in-the-world");
    expect(posts[0].officialContent?.some((block) => block.type === "image")).toBe(true);
    expect(posts.map((post) => post.publishedAt)).toEqual(posts.map((post) => post.publishedAt).sort().reverse());
    await expect(fetchPostBySlug("protect-lucky-from-monsoon-flooding")).resolves.toMatchObject({ isExcerptOnly: true });
    await expect(fetchPostBySlug("anything")).resolves.toBeNull();
  });

  it("uses the official WhatsApp number without inventing other contact details", async () => {
    const settings = await fetchContactSettings();
    expect(settings.email).toBe("");
    expect(settings.whatsapp).toBe("9779803514837");
  });

  it("serves the published bank details even without a database", async () => {
    await expect(fetchBankDetails()).resolves.toMatchObject({
      accountHolder: "Association Moey",
      beneficiaryAddress: "Rue de la Sagne 21\n1347 Le Sentier\nSwitzerland",
      bankName: "PostFinance SA",
      bankAddress: "Mingerstrasse 20\n3030 Bern\nSwitzerland",
      accountNumber: "14-90985-7",
      iban: "CH30 0900 0000 1409 0985 7",
      bic: "POFICHBEXXX",
    });
  });

  it("does not fake saving an enquiry without a database", async () => {
    const result = await saveEnquiryRecord({
      type: "contact",
      name: "Jean Dupont",
      email: "jean@example.org",
      message: "Bonjour",
    });
    expect(result).toEqual({ ok: false, reason: "no-db" });
  });
});

describe("bank transfer settings", () => {
  const saved = { accountHolder: "", bankName: "", bic: "", note: { en: "Reference: Donation", fr: "" } };

  it("adds the published details to settings for the same IBAN", () => {
    expect(resolveBankDetails({ ...saved, iban: " ch3009000000140909857 " })).toMatchObject({
      accountNumber: "14-90985-7",
      bic: "POFICHBEXXX",
      note: saved.note,
    });
  });

  it("does not mix in PostFinance details for a different configured account", () => {
    const configured = { ...saved, iban: "DE89 3704 0044 0532 0130 00" };
    expect(resolveBankDetails(configured)).toEqual(configured);
  });
});
