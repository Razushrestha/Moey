import { describe, expect, it } from "vitest";
import { parseDonationInput } from "@/lib/donations/input";

/* Server-side donate form validation (spec §6/§8). */

const valid = {
  frequency: "monthly",
  currency: "CHF",
  amountMinor: "3000",
  designation: "general",
  name: "Jean Dupont",
  email: "jean@example.org",
  newsletterConsent: undefined,
  locale: "fr",
};

describe("parseDonationInput", () => {
  it("parses a valid donation", () => {
    const result = parseDonationInput(valid);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.amountMinor).toBe(3000);
      expect(result.data.frequency).toBe("monthly");
      expect(result.data.newsletterConsent).toBe(false);
    }
  });

  it("maps the newsletter checkbox to an explicit boolean", () => {
    const consented = parseDonationInput({ ...valid, newsletterConsent: "on" });
    expect(consented.ok && consented.data.newsletterConsent).toBe(true);
  });

  it("rejects an amount below the custom minimum for the currency", () => {
    const result = parseDonationInput({ ...valid, amountMinor: "400" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fieldErrors.amount).toBe(true);
  });

  it("accepts the custom minimum exactly (spec §6: 500 minor units)", () => {
    const result = parseDonationInput({ ...valid, amountMinor: "500" });
    expect(result.ok).toBe(true);
  });

  it("rejects non-integer minor units", () => {
    const result = parseDonationInput({ ...valid, amountMinor: "10.5" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fieldErrors.amount).toBe(true);
  });

  it("rejects absurdly large amounts (sanity cap)", () => {
    const result = parseDonationInput({ ...valid, amountMinor: "99999999" });
    expect(result.ok).toBe(false);
  });

  it("rejects unknown currencies, frequencies and designations", () => {
    for (const patch of [
      { currency: "GBP" },
      { frequency: "yearly" },
      { designation: "dumbo" },
    ]) {
      expect(parseDonationInput({ ...valid, ...patch }).ok).toBe(false);
    }
  });

  it("rejects an invalid email and an empty name with field errors", () => {
    const badEmail = parseDonationInput({ ...valid, email: "nope" });
    expect(!badEmail.ok && badEmail.fieldErrors.email).toBe(true);
    const noName = parseDonationInput({ ...valid, name: "  " });
    expect(!noName.ok && noName.fieldErrors.name).toBe(true);
  });

  it("accepts every spec designation", () => {
    for (const designation of [
      "general",
      "feed-day",
      "vet-care",
      "night-shelter",
      "lucky-kali",
      "begam-kali",
    ]) {
      expect(parseDonationInput({ ...valid, designation }).ok).toBe(true);
    }
  });
});
