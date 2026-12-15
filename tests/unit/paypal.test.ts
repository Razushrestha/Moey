import { describe, expect, it } from "vitest";
import { majorToMinor, minorToMajor } from "@/lib/donations/major-units";
import { decodePaypalMeta, encodePaypalMeta } from "@/lib/donations/paypal-meta";
import { handlePaypalEvent } from "@/lib/donations/paypal-webhook";
import { createMemoryDonationStore } from "@/lib/donations/memory-store";
import type { ReceiptRequest } from "@/lib/donations/webhook";
import { createBankReference } from "@/lib/donations/bank";

const meta = {
  locale: "fr" as const,
  frequency: "once" as const,
  designation: "night-shelter" as const,
  newsletterConsent: true,
  email: "donor@example.org",
  name: "Dora Donor",
};

describe("PayPal amounts", () => {
  it("converts two-decimal major units to minor units", () => {
    expect(majorToMinor("33.00")).toBe(3300);
    expect(minorToMajor(3300)).toBe("33.00");
    expect(minorToMajor(5)).toBe("0.05");
  });

  it("rejects amounts that are not exactly two decimals", () => {
    expect(majorToMinor("33")).toBeNull();
    expect(majorToMinor("33.0")).toBeNull();
    expect(majorToMinor("33.005")).toBeNull();
  });
});

describe("PayPal custom_id", () => {
  it("round-trips donation metadata", () => {
    const decoded = decodePaypalMeta(encodePaypalMeta(meta));
    expect(decoded).toEqual(meta);
  });

  it("stays within PayPal's 127-character limit by shortening the name", () => {
    const encoded = encodePaypalMeta({
      ...meta,
      name: "A".repeat(200),
    });
    expect(encoded.length).toBeLessThanOrEqual(127);
    const decoded = decodePaypalMeta(encoded);
    expect(decoded?.email).toBe(meta.email);
    expect(decoded?.designation).toBe("night-shelter");
    expect(decoded?.name.length).toBeLessThan(200);
  });

  it("rejects a tampered payload", () => {
    expect(decodePaypalMeta("not-json")).toBeNull();
    expect(decodePaypalMeta(JSON.stringify({ l: "fr", f: "o", d: "nope" }))).toBeNull();
  });
});

describe("handlePaypalEvent", () => {
  function setup() {
    const store = createMemoryDonationStore();
    const receipts: ReceiptRequest[] = [];
    return {
      store,
      receipts,
      send: async (request: ReceiptRequest) => {
        receipts.push(request);
      },
    };
  }

  const capture = {
    id: "evt_capture_1",
    event_type: "PAYMENT.CAPTURE.COMPLETED",
    resource: {
      id: "CAP_1",
      custom_id: encodePaypalMeta(meta),
      amount: { currency_code: "USD", value: "33.00" },
    },
  };

  it("records a captured one-off gift and sends a receipt", async () => {
    const { store, receipts, send } = setup();
    const result = await handlePaypalEvent(capture, store, send);
    expect(result).toEqual({ outcome: "recorded", created: true });
    expect(store.donations[0].provider).toBe("paypal");
    expect(store.donations[0].providerRef).toBe("CAP_1");
    expect(store.donations[0].amountMinor).toBe(3300);
    expect(store.donations[0].currency).toBe("USD");
    expect(store.donations[0].baseAmountMinor).toBeUndefined();
    expect(store.donations[0].campaignSlug).toBe("night-shelter");
    expect(store.donors.get("donor@example.org")?.newsletterConsentAt).toBeInstanceOf(Date);
    expect(receipts).toHaveLength(1);
  });

  it("is idempotent for a redelivered event", async () => {
    const { store, receipts, send } = setup();
    await handlePaypalEvent(capture, store, send);
    const second = await handlePaypalEvent(capture, store, send);
    expect(second).toEqual({ outcome: "duplicate" });
    expect(store.donations).toHaveLength(1);
    expect(receipts).toHaveLength(1);
  });

  it("records a subscription sale in CHF with an exact base amount", async () => {
    const { store, send } = setup();
    const result = await handlePaypalEvent(
      {
        id: "evt_sale_1",
        event_type: "PAYMENT.SALE.COMPLETED",
        resource: {
          id: "SALE_1",
          billing_agreement_id: "I-SUB",
          custom: encodePaypalMeta({ ...meta, frequency: "monthly", newsletterConsent: false }),
          amount: { currency: "CHF", total: "15.00" },
        },
      },
      store,
      send,
    );
    expect(result).toEqual({ outcome: "recorded", created: true });
    expect(store.donations[0].frequency).toBe("monthly");
    expect(store.donations[0].subscriptionRef).toBe("I-SUB");
    expect(store.donations[0].baseAmountMinor).toBe(1500);
    expect(store.donors.get("donor@example.org")?.newsletterConsentAt).toBeUndefined();
  });

  it("does not record an event it cannot rebuild", async () => {
    const { store, receipts, send } = setup();
    const result = await handlePaypalEvent(
      {
        id: "evt_bad",
        event_type: "PAYMENT.CAPTURE.COMPLETED",
        resource: { id: "CAP_X", amount: { currency_code: "USD", value: "10.00" } },
      },
      store,
      send,
    );
    expect(result).toEqual({ outcome: "unusable" });
    expect(store.donations).toHaveLength(0);
    expect(receipts).toHaveLength(0);
    expect(store.events.has("paypal:evt_bad")).toBe(true);
  });
});

describe("bank reference", () => {
  it("looks like a transfer communication code", () => {
    expect(createBankReference()).toMatch(/^MOEY-[0-9A-F]{8}$/);
  });
});
