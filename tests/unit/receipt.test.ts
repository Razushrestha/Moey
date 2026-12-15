import { describe, expect, it } from "vitest";
import { buildReceiptEmail } from "@/lib/email/receipt";
import type { ReceiptRequest } from "@/lib/donations/webhook";

/*
 * Receipt email content (spec §8/§13): confirms the payment only — no tax
 * claims until the association supplies the wording (TODO(client)).
 */

const base: ReceiptRequest = {
  to: "donor@example.org",
  name: "Dora Donor",
  locale: "fr",
  amountMinor: 3300,
  currency: "USD",
  frequency: "once",
  designation: "night-shelter",
};

describe("buildReceiptEmail", () => {
  it("builds a French receipt with amount, frequency and designation", () => {
    const { subject, text } = buildReceiptEmail(base);
    expect(subject).toContain("Association Moey");
    expect(text).toContain("Dora Donor");
    expect(text).toContain("don unique");
    expect(text).toContain("Un abri de nuit pour Begam");
    expect(text).toContain("33");
  });

  it("builds an English receipt", () => {
    const { text } = buildReceiptEmail({
      ...base,
      locale: "en",
      frequency: "monthly",
      designation: "general",
    });
    expect(text).toContain("$33.00");
    expect(text).toContain("monthly donation");
    expect(text).toContain("Where the need is most urgent");
  });

  it("makes no tax claim (spec §13 — wording is TODO(client))", () => {
    for (const locale of ["fr", "en"] as const) {
      const { text, html } = buildReceiptEmail({ ...base, locale });
      expect(text).not.toMatch(/fiscal|déductible|deductib|tax/i);
      expect(html).not.toMatch(/fiscal|déductible|deductib|tax/i);
    }
  });

  it("escapes HTML in donor-supplied values", () => {
    const { html, text } = buildReceiptEmail({
      ...base,
      name: "<script>alert(1)</script>",
    });
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
    // Plain-text part keeps the raw name (no HTML context there).
    expect(text).toContain("<script>");
  });

  it("falls back to a generic greeting without a name", () => {
    const { text } = buildReceiptEmail({ ...base, name: "" });
    expect(text).toContain("Bonjour,");
  });
});
