import { BASE_CURRENCY, isCurrency, type Currency } from "@/lib/money";
import { DESIGNATION_LINKS } from "./config";
import { majorToMinor } from "./major-units";
import { decodePaypalMeta } from "./paypal-meta";
import type { DonationStore } from "./store";
import type { ReceiptRequest } from "./webhook";

/*
 * PayPal webhook handling, pure and framework-free (unit-testable with a
 * memory store). The route verifies the signature first.
 *
 * A donation is recorded only from these events, never from the browser
 * return (spec §8, same rule as Stripe):
 * - PAYMENT.CAPTURE.COMPLETED — one-off order, after the return route captures it
 * - PAYMENT.SALE.COMPLETED — each monthly subscription charge, including the first
 * Other events are stored for idempotency only.
 */

export interface PaypalEvent {
  id: string;
  event_type: string;
  resource?: {
    id?: string;
    custom_id?: string;
    custom?: string;
    billing_agreement_id?: string;
    amount?: {
      currency_code?: string;
      value?: string;
      currency?: string;
      total?: string;
    };
  };
}

export type PaypalWebhookResult =
  | { outcome: "duplicate" }
  | { outcome: "ignored" }
  | { outcome: "recorded"; created: boolean }
  | { outcome: "unusable" };

function amountOf(resource: NonNullable<PaypalEvent["resource"]>): {
  amountMinor: number;
  currency: Currency;
} | null {
  const raw = resource.amount?.value ?? resource.amount?.total;
  const currency = (resource.amount?.currency_code ?? resource.amount?.currency)?.toUpperCase();
  if (!raw || !currency || !isCurrency(currency)) return null;
  const amountMinor = majorToMinor(raw);
  if (amountMinor === null || amountMinor <= 0) return null;
  return { amountMinor, currency };
}

export async function handlePaypalEvent(
  event: PaypalEvent,
  store: DonationStore,
  sendReceipt: (request: ReceiptRequest) => Promise<void>,
): Promise<PaypalWebhookResult> {
  if (await store.hasProcessedEvent("paypal", event.id)) {
    return { outcome: "duplicate" };
  }

  let result: PaypalWebhookResult = { outcome: "ignored" };
  const resource = event.resource;
  const isPayment =
    event.event_type === "PAYMENT.CAPTURE.COMPLETED" ||
    event.event_type === "PAYMENT.SALE.COMPLETED";

  if (isPayment && resource?.id) {
    const meta = decodePaypalMeta(resource.custom_id ?? resource.custom);
    const amount = amountOf(resource);
    if (!meta || !amount) {
      result = { outcome: "unusable" };
    } else {
      const frequency =
        event.event_type === "PAYMENT.SALE.COMPLETED" ? "monthly" : meta.frequency;
      const links = DESIGNATION_LINKS[meta.designation];
      const created = await store.recordPaidDonation({
        provider: "paypal",
        providerRef: resource.id,
        subscriptionRef: resource.billing_agreement_id,
        donorEmail: meta.email,
        donorName: meta.name,
        locale: meta.locale,
        // A renewal carries the original custom_id; first consent still wins
        // in the store, so a later sale cannot revoke or duplicate it.
        newsletterConsent: meta.newsletterConsent,
        amountMinor: amount.amountMinor,
        currency: amount.currency,
        baseAmountMinor:
          amount.currency === BASE_CURRENCY ? amount.amountMinor : undefined,
        frequency,
        campaignSlug: links.campaignSlug,
        elephantSlug: links.elephantSlug,
      });
      if (created) {
        const { recordAnalytics } = await import("@/lib/analytics/record");
        await recordAnalytics({
          event: "donation_completed",
          locale: meta.locale,
          path: "/donate",
        });
        await sendReceipt({
          to: meta.email,
          name: meta.name,
          locale: meta.locale,
          amountMinor: amount.amountMinor,
          currency: amount.currency,
          frequency,
          designation: meta.designation,
        });
      }
      result = { outcome: "recorded", created };
    }
  }

  await store.markEventProcessed("paypal", event.id, event.event_type);
  return result;
}
