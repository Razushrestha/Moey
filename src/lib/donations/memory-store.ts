import type { DonationStore, RecordDonationInput } from "./store";

/*
 * In-memory DonationStore for unit tests (no MongoDB needed — the spec
 * does not sanction a memory-server dependency). Mirrors the production
 * semantics: event idempotency, providerRef uniqueness, donor upsert with
 * first-consent-wins.
 */
export function createMemoryDonationStore(): DonationStore & {
  events: Map<string, string>;
  donations: Array<RecordDonationInput & { status: "paid" }>;
  donors: Map<
    string,
    { name: string; locale: string; newsletterConsentAt?: Date; stripeCustomerId?: string }
  >;
} {
  const events = new Map<string, string>();
  const donations: Array<RecordDonationInput & { status: "paid" }> = [];
  const donors = new Map<
    string,
    { name: string; locale: string; newsletterConsentAt?: Date; stripeCustomerId?: string }
  >();

  return {
    events,
    donations,
    donors,

    async hasProcessedEvent(provider, eventId) {
      return events.has(`${provider}:${eventId}`);
    },

    async markEventProcessed(provider, eventId, type) {
      events.set(`${provider}:${eventId}`, type);
    },

    async recordPaidDonation(input) {
      const key = `${input.provider}:${input.providerRef}`;
      if (donations.some((d) => `${d.provider}:${d.providerRef}` === key)) {
        return false;
      }
      donations.push({ ...input, status: "paid" });

      const email = input.donorEmail.toLowerCase();
      const existing = donors.get(email);
      const newsletterConsentAt =
        existing?.newsletterConsentAt ??
        (input.newsletterConsent ? new Date() : undefined);
      donors.set(email, {
        name: input.donorName || existing?.name || "",
        locale: input.locale,
        newsletterConsentAt,
        stripeCustomerId: input.stripeCustomerId ?? existing?.stripeCustomerId,
      });
      return true;
    },
  };
}
