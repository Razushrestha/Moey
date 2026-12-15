import { describe, expect, it } from "vitest";
import {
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
    expect(begam?.story.fr).toContain("mars 2026");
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

  it("serves no posts (news must be real, never invented)", async () => {
    await expect(fetchPublishedPosts()).resolves.toEqual([]);
    await expect(fetchPostBySlug("anything")).resolves.toBeNull();
  });

  it("serves empty contact settings until the client provides them", async () => {
    const settings = await fetchContactSettings();
    expect(settings.email).toBe("");
    expect(settings.whatsapp).toBe("");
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
