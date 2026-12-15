import { describe, expect, it } from "vitest";
import type Stripe from "stripe";
import { handleStripeEvent, type ReceiptRequest } from "@/lib/donations/webhook";
import { createMemoryDonationStore } from "@/lib/donations/memory-store";

/*
 * Stripe webhook handling (spec §8): idempotency, verified-payment-only
 * recording, monthly renewals without double counting. Uses the in-memory
 * store and fabricated events matching the pinned API's shapes
 * (invoice.parent.subscription_details carries the metadata snapshot).
 */

function checkoutSessionEvent(overrides: Record<string, unknown> = {}) {
  return {
    id: "evt_checkout_1",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_test_1",
        mode: "payment",
        amount_total: 3300,
        currency: "usd",
        customer: "cus_1",
        customer_details: { email: "donor@example.org", name: "Dora Donor" },
        payment_status: "paid",
        subscription: null,
        metadata: {
          frequency: "once",
          designation: "night-shelter",
          locale: "fr",
          donorName: "Dora Donor",
          newsletterConsent: "yes",
          campaignSlug: "night-shelter",
          elephantSlug: "",
        },
        ...overrides,
      },
    },
  } as unknown as Stripe.Event;
}

function invoicePaidEvent(overrides: Record<string, unknown> = {}) {
  return {
    id: "evt_invoice_1",
    type: "invoice.paid",
    data: {
      object: {
        id: "in_1",
        billing_reason: "subscription_cycle",
        amount_paid: 1500,
        currency: "chf",
        customer: "cus_1",
        customer_email: "donor@example.org",
        parent: {
          subscription_details: {
            subscription: "sub_1",
            metadata: {
              frequency: "monthly",
              designation: "begam-kali",
              locale: "en",
              donorName: "Dora Donor",
              newsletterConsent: "no",
              campaignSlug: "",
              elephantSlug: "begam-kali",
            },
          },
        },
        ...overrides,
      },
    },
  } as unknown as Stripe.Event;
}

function setup() {
  const store = createMemoryDonationStore();
  const receipts: ReceiptRequest[] = [];
  return {
    store,
    receipts,
    deps: {
      getCustomerEmail: async () => "fallback@example.org",
      sendReceipt: async (request: ReceiptRequest) => {
        receipts.push(request);
      },
    },
  };
}

describe("handleStripeEvent — checkout.session.completed", () => {
  it("records a verified one-off donation and sends the receipt", async () => {
    const { store, receipts, deps } = setup();
    const result = await handleStripeEvent(checkoutSessionEvent(), store, deps);

    expect(result).toEqual({ outcome: "recorded", created: true });
    expect(store.donations).toHaveLength(1);
    const donation = store.donations[0];
    expect(donation.provider).toBe("stripe");
    expect(donation.providerRef).toBe("cs_test_1");
    expect(donation.frequency).toBe("once");
    expect(donation.amountMinor).toBe(3300);
    expect(donation.currency).toBe("USD");
    // Non-CHF: no invented conversion (TODO(client) FX).
    expect(donation.baseAmountMinor).toBeUndefined();
    expect(donation.campaignSlug).toBe("night-shelter");

    const donor = store.donors.get("donor@example.org");
    expect(donor?.newsletterConsentAt).toBeInstanceOf(Date);
    expect(donor?.stripeCustomerId).toBe("cus_1");

    expect(receipts).toHaveLength(1);
    expect(receipts[0].to).toBe("donor@example.org");
    expect(receipts[0].designation).toBe("night-shelter");
    expect(receipts[0].locale).toBe("fr");
  });

  it("sets the CHF base amount exactly for CHF donations", async () => {
    const { store, deps } = setup();
    await handleStripeEvent(
      checkoutSessionEvent({ currency: "chf" }),
      store,
      deps,
    );
    expect(store.donations[0].baseAmountMinor).toBe(3300);
  });

  it("is idempotent: a redelivered event is a no-op", async () => {
    const { store, receipts, deps } = setup();
    const event = checkoutSessionEvent();
    await handleStripeEvent(event, store, deps);
    const second = await handleStripeEvent(event, store, deps);

    expect(second).toEqual({ outcome: "duplicate" });
    expect(store.donations).toHaveLength(1);
    expect(receipts).toHaveLength(1);
  });

  it("stays idempotent across different events for the same session", async () => {
    const { store, receipts, deps } = setup();
    await handleStripeEvent(checkoutSessionEvent(), store, deps);
    // Same session, different event id (e.g. after a 500 + Stripe retry via resend).
    const replay = checkoutSessionEvent();
    (replay as { id: string }).id = "evt_checkout_2";
    const result = await handleStripeEvent(replay, store, deps);

    expect(result).toEqual({ outcome: "recorded", created: false });
    expect(store.donations).toHaveLength(1);
    expect(receipts).toHaveLength(1);
  });

  it("records monthly mode as a monthly donation with the subscription ref", async () => {
    const { store, deps } = setup();
    await handleStripeEvent(
      checkoutSessionEvent({ mode: "subscription", subscription: "sub_1" }),
      store,
      deps,
    );
    expect(store.donations[0].frequency).toBe("monthly");
    expect(store.donations[0].subscriptionRef).toBe("sub_1");
  });

  it("does not record a session that completed before the money arrived", async () => {
    const { store, receipts, deps } = setup();
    const result = await handleStripeEvent(
      checkoutSessionEvent({ payment_status: "unpaid" }),
      store,
      deps,
    );
    expect(result).toEqual({ outcome: "ignored" });
    expect(store.donations).toHaveLength(0);
    expect(receipts).toHaveLength(0);
    expect(store.events.has("stripe:evt_checkout_1")).toBe(true);
  });

  it("records a delayed payment once Stripe confirms it succeeded", async () => {
    const { store, deps } = setup();
    const event = checkoutSessionEvent();
    (event as { type: string }).type = "checkout.session.async_payment_succeeded";
    const result = await handleStripeEvent(event, store, deps);
    expect(result).toEqual({ outcome: "recorded", created: true });
    expect(store.donations).toHaveLength(1);
  });

  it("refuses to record a session without an email", async () => {
    const { store, receipts, deps } = setup();
    const result = await handleStripeEvent(
      checkoutSessionEvent({ customer_details: { email: null, name: null } }),
      store,
      deps,
    );
    expect(result).toEqual({ outcome: "unusable" });
    expect(store.donations).toHaveLength(0);
    expect(receipts).toHaveLength(0);
    // …but the event is still marked processed so Stripe stops retrying it.
    expect(store.events.has("stripe:evt_checkout_1")).toBe(true);
  });
});

describe("handleStripeEvent — invoice.paid (renewals)", () => {
  it("records a subscription_cycle renewal from the metadata snapshot", async () => {
    const { store, receipts, deps } = setup();
    const result = await handleStripeEvent(invoicePaidEvent(), store, deps);

    expect(result).toEqual({ outcome: "recorded", created: true });
    const donation = store.donations[0];
    expect(donation.providerRef).toBe("in_1");
    expect(donation.frequency).toBe("monthly");
    expect(donation.subscriptionRef).toBe("sub_1");
    expect(donation.elephantSlug).toBe("begam-kali");
    expect(donation.amountMinor).toBe(1500);
    // CHF invoice → exact base amount.
    expect(donation.baseAmountMinor).toBe(1500);

    expect(receipts).toHaveLength(1);
    expect(receipts[0].frequency).toBe("monthly");
    expect(receipts[0].locale).toBe("en");
  });

  it("ignores the subscription_create invoice (already counted at checkout)", async () => {
    const { store, deps } = setup();
    const result = await handleStripeEvent(
      invoicePaidEvent({ billing_reason: "subscription_create" }),
      store,
      deps,
    );
    expect(result).toEqual({ outcome: "ignored" });
    expect(store.donations).toHaveLength(0);
  });

  it("never sets newsletter consent from a renewal", async () => {
    const { store, deps } = setup();
    await handleStripeEvent(invoicePaidEvent(), store, deps);
    expect(store.donors.get("donor@example.org")?.newsletterConsentAt).toBeUndefined();
  });

  it("falls back to the customer lookup when the invoice has no email", async () => {
    const { store, deps } = setup();
    await handleStripeEvent(
      invoicePaidEvent({ customer_email: null }),
      store,
      deps,
    );
    expect(store.donations[0].donorEmail).toBe("fallback@example.org");
  });
});

describe("handleStripeEvent — other events", () => {
  it("records unrelated events for idempotency without side effects", async () => {
    const { store, receipts, deps } = setup();
    const event = {
      id: "evt_sub_deleted",
      type: "customer.subscription.deleted",
      data: { object: { id: "sub_1" } },
    } as unknown as Stripe.Event;

    const result = await handleStripeEvent(event, store, deps);
    expect(result).toEqual({ outcome: "ignored" });
    expect(store.donations).toHaveLength(0);
    expect(receipts).toHaveLength(0);
    expect(store.events.has("stripe:evt_sub_deleted")).toBe(true);
  });
});
