import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import {
  Admin,
  Campaign,
  Donation,
  Donor,
  Elephant,
  Enquiry,
  Post,
  Settings,
  WebhookEvent,
} from "@/lib/db/models";

const objectId = () => new mongoose.Types.ObjectId();

function validDonation(overrides: Record<string, unknown> = {}) {
  return {
    donorId: objectId(),
    amountMinor: 3300,
    currency: "USD",
    baseAmountMinor: 2900,
    frequency: "once",
    provider: "stripe",
    providerRef: "cs_test_123",
    ...overrides,
  };
}

describe("Donation model", () => {
  it("validates a well-formed donation", async () => {
    await expect(new Donation(validDonation()).validate()).resolves.toBeUndefined();
  });

  it("rejects non-integer minor units", async () => {
    await expect(
      new Donation(validDonation({ amountMinor: 10.5 })).validate(),
    ).rejects.toThrow(/minor units/);
  });

  it("rejects unknown enums and missing required fields", async () => {
    await expect(
      new Donation(validDonation({ provider: "cheque" })).validate(),
    ).rejects.toThrow(/provider/);
    await expect(
      new Donation(validDonation({ providerRef: undefined })).validate(),
    ).rejects.toThrow(/providerRef/);
    await expect(
      new Donation(validDonation({ frequency: "yearly" })).validate(),
    ).rejects.toThrow(/frequency/);
  });

  it("has a unique index on provider + providerRef (spec §7)", () => {
    const hasUnique = Donation.schema
      .indexes()
      .some(
        ([fields, options]) =>
          fields.provider === 1 && fields.providerRef === 1 && options?.unique === true,
      );
    expect(hasUnique).toBe(true);
  });

  it("defaults status to pending — never paid without a webhook (spec §8)", () => {
    expect(new Donation(validDonation()).status).toBe("pending");
    expect(new Donation(validDonation()).paidAt).toBeUndefined();
  });
});

describe("WebhookEvent model", () => {
  it("has a unique index on provider + eventId (spec §7)", () => {
    const hasUnique = WebhookEvent.schema
      .indexes()
      .some(
        ([fields, options]) =>
          fields.provider === 1 && fields.eventId === 1 && options?.unique === true,
      );
    expect(hasUnique).toBe(true);
  });
});

describe("Donor model", () => {
  it("normalises email to lowercase", () => {
    expect(new Donor({ email: "  Foo@Example.COM " }).email).toBe("foo@example.com");
  });

  it("has no newsletter consent by default (spec §6: separate, unchecked box)", () => {
    expect(new Donor({ email: "a@b.c" }).newsletterConsentAt).toBeUndefined();
  });
});

describe("Other models", () => {
  it("Campaign defaults to draft with zero raised", () => {
    const campaign = new Campaign({ slug: "night-shelter", goalMinor: 900000 });
    expect(campaign.status).toBe("draft");
    expect(campaign.raisedMinor).toBe(0);
    expect(campaign.offlineRaisedMinor).toBe(0);
    expect(campaign.currency).toBe("CHF");
  });

  it("Elephant requires a slug and stays unpublished by default", async () => {
    const elephant = new Elephant({ name: "Lucky Kali" });
    expect(elephant.published).toBe(false);
    await expect(elephant.validate()).rejects.toThrow(/slug/);
  });

  it("Post stores bilingual content", () => {
    const post = new Post({
      slug: "hello",
      title: { fr: "Bonjour", en: "Hello" },
    });
    expect(post.title.fr).toBe("Bonjour");
    expect(post.publishedAt).toBeUndefined();
  });

  it("Enquiry validates type", async () => {
    await expect(
      new Enquiry({ type: "press", name: "A", email: "a@b.c", message: "hi" }).validate(),
    ).rejects.toThrow(/type/);
  });

  it("Settings is a singleton with spec defaults (custom minimums)", () => {
    const settings = new Settings();
    expect(settings.key).toBe("global");
    expect(settings.customMinimumMinor?.USD).toBe(500);
    expect(settings.monthlyAmounts?.USD).toEqual([]);
  });

  it("Admin defaults to editor role", () => {
    expect(new Admin({ email: "a@b.c" }).role).toBe("editor");
  });
});
