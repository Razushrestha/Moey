import type Stripe from "stripe";
import { BASE_CURRENCY, isCurrency } from "@/lib/money";
import type { DonationFrequency, DonationDesignation } from "./config";
import type { DonationStore } from "./store";

/*
 * Stripe webhook handling, pure and framework-free (unit-testable with a
 * memory store and fabricated events; the route handler in
 * src/app/api/webhooks/stripe/route.ts only verifies the signature and
 * wires real dependencies).
 *
 * Rules (spec §8):
 * - Every event is recorded BEFORE processing; a retried delivery is a no-op.
 * - Donations are only ever written from verified webhooks (never from the
 *   browser redirect back).
 * - Monthly subscriptions: the initial payment is recorded from
 *   checkout.session.completed; renewals from invoice.paid with
 *   billing_reason = "subscription_cycle" (the "subscription_create" invoice
 *   would double-count the first payment).
 */

export interface ReceiptRequest {
  to: string;
  name: string;
  locale: "fr" | "en";
  amountMinor: number;
  currency: string;
  frequency: DonationFrequency;
  designation: DonationDesignation;
}

export interface StripeWebhookDeps {
  /** Fallback donor email lookup for renewal invoices without one. */
  getCustomerEmail(customerId: string): Promise<string | null>;
  /** Sends the receipt email; must not throw (log internally). */
  sendReceipt(request: ReceiptRequest): Promise<void>;
}

export type StripeWebhookResult =
  | { outcome: "duplicate" }
  | { outcome: "ignored" }
  | { outcome: "recorded"; created: boolean }
  | { outcome: "unusable" };

function metadataOf(source: { metadata?: Stripe.Metadata | null } | null | undefined) {
  return source?.metadata ?? {};
}

function designationOf(metadata: Stripe.Metadata): DonationDesignation {
  const value = metadata.designation;
  const known: readonly string[] = [
    "general",
    "feed-day",
    "vet-care",
    "night-shelter",
    "lucky-kali",
    "begam-kali",
  ];
  return value && known.includes(value) ? (value as DonationDesignation) : "general";
}

export async function handleStripeEvent(
  event: Stripe.Event,
  store: DonationStore,
  deps: StripeWebhookDeps,
): Promise<StripeWebhookResult> {
  if (await store.hasProcessedEvent("stripe", event.id)) {
    return { outcome: "duplicate" };
  }

  let result: StripeWebhookResult = { outcome: "ignored" };

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object as Stripe.Checkout.Session;
    const metadata = metadataOf(session);
    const email = session.customer_details?.email ?? null;
    const amountMinor = session.amount_total ?? null;
    const currency = session.currency?.toUpperCase();

    // checkout.session.completed also fires for delayed methods (bank
    // transfer, etc.) while payment_status is still "unpaid". Those are
    // recorded later, from checkout.session.async_payment_succeeded.
    const settled =
      session.payment_status === "paid" ||
      session.payment_status === "no_payment_required";

    if (!settled) {
      result = { outcome: "ignored" };
    } else if (!email || amountMinor === null || !currency || !isCurrency(currency)) {
      result = { outcome: "unusable" };
    } else {
      const frequency: DonationFrequency =
        session.mode === "subscription" ? "monthly" : "once";
      const designation = designationOf(metadata);
      const created = await store.recordPaidDonation({
        provider: "stripe",
        providerRef: session.id,
        subscriptionRef:
          typeof session.subscription === "string" ? session.subscription : undefined,
        donorEmail: email,
        donorName: metadata.donorName ?? session.customer_details?.name ?? "",
        locale: metadata.locale === "fr" ? "fr" : "en",
        newsletterConsent: metadata.newsletterConsent === "yes",
        stripeCustomerId:
          typeof session.customer === "string" ? session.customer : undefined,
        amountMinor,
        currency,
        // TODO(client): FX — non-CHF base amounts come from Stripe balance
        // transactions once the live account exists; never invented rates.
        baseAmountMinor: currency === BASE_CURRENCY ? amountMinor : undefined,
        frequency,
        campaignSlug: metadata.campaignSlug || undefined,
        elephantSlug: metadata.elephantSlug || undefined,
      });
      if (created) {
        const { recordAnalytics } = await import("@/lib/analytics/record");
        await recordAnalytics({
          event: "donation_completed",
          locale: metadata.locale === "fr" ? "fr" : "en",
          path: "/donate",
          utmSource: metadata.utmSource || undefined,
          utmMedium: metadata.utmMedium || undefined,
          utmCampaign: metadata.utmCampaign || undefined,
        });
        await deps.sendReceipt({
          to: email,
          name: metadata.donorName ?? session.customer_details?.name ?? "",
          locale: metadata.locale === "fr" ? "fr" : "en",
          amountMinor,
          currency,
          frequency,
          designation,
        });
      }
      result = { outcome: "recorded", created };
    }
  } else if (event.type === "invoice.paid") {
    const invoice = event.data.object as Stripe.Invoice;

    if (invoice.billing_reason !== "subscription_cycle") {
      // subscription_create is already counted via checkout.session.completed.
      result = { outcome: "ignored" };
    } else {
      // The invoice carries an immutable snapshot of the subscription
      // metadata (Stripe API 2023+), so renewals keep the original
      // designation without an extra API call.
      const subscriptionDetails = invoice.parent?.subscription_details ?? null;
      const metadata = metadataOf(subscriptionDetails);
      const currency = invoice.currency?.toUpperCase();
      const email =
        invoice.customer_email ??
        (typeof invoice.customer === "string"
          ? await deps.getCustomerEmail(invoice.customer)
          : null);

      if (!email || !isCurrency(currency)) {
        result = { outcome: "unusable" };
      } else {
        const designation = designationOf(metadata);
        const created = await store.recordPaidDonation({
          provider: "stripe",
          providerRef: invoice.id,
          subscriptionRef:
            typeof subscriptionDetails?.subscription === "string"
              ? subscriptionDetails.subscription
              : undefined,
          donorEmail: email,
          donorName: metadata.donorName ?? "",
          locale: metadata.locale === "fr" ? "fr" : "en",
          // Consent was captured (or not) at checkout; a renewal never sets it.
          newsletterConsent: false,
          stripeCustomerId:
            typeof invoice.customer === "string" ? invoice.customer : undefined,
          amountMinor: invoice.amount_paid,
          currency,
          baseAmountMinor:
            currency === BASE_CURRENCY ? invoice.amount_paid : undefined,
          frequency: "monthly",
          campaignSlug: metadata.campaignSlug || undefined,
          elephantSlug: metadata.elephantSlug || undefined,
        });
        if (created) {
          const { recordAnalytics } = await import("@/lib/analytics/record");
          await recordAnalytics({
            event: "donation_completed",
            locale: metadata.locale === "fr" ? "fr" : "en",
            path: "/donate",
            utmSource: metadata.utmSource || undefined,
            utmMedium: metadata.utmMedium || undefined,
            utmCampaign: metadata.utmCampaign || undefined,
          });
          await deps.sendReceipt({
            to: email,
            name: metadata.donorName ?? "",
            locale: metadata.locale === "fr" ? "fr" : "en",
            amountMinor: invoice.amount_paid,
            currency,
            frequency: "monthly",
            designation,
          });
        }
        result = { outcome: "recorded", created };
      }
    }
  }
  // Everything else (incl. customer.subscription.deleted) is recorded for
  // idempotency only. Phase 6 admin reads live subscription state from
  // Stripe — no local subscription entity to keep in sync.

  await store.markEventProcessed("stripe", event.id, event.type);
  return result;
}
