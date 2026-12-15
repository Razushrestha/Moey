import { dbConnect } from "@/lib/db/mongoose";
import { Campaign, Donation, Donor, Elephant, WebhookEvent } from "@/lib/db/models";
import type { Currency } from "@/lib/money";

/*
 * Donation persistence, behind a small interface so the webhook handler is
 * unit-testable without MongoDB (see memory-store.ts). The Mongoose
 * implementation is the production path.
 */

export interface RecordDonationInput {
  provider: "stripe" | "paypal";
  providerRef: string;
  subscriptionRef?: string;
  donorEmail: string;
  donorName: string;
  locale: "fr" | "en";
  newsletterConsent: boolean;
  stripeCustomerId?: string;
  amountMinor: number;
  currency: Currency;
  /** CHF amount when exactly known (CHF donations); unset otherwise (TODO FX). */
  baseAmountMinor?: number;
  frequency: "once" | "monthly";
  campaignSlug?: string;
  elephantSlug?: string;
}

export type WebhookProvider = RecordDonationInput["provider"];

export interface DonationStore {
  /** Idempotency: was this provider event already processed? (spec §8) */
  hasProcessedEvent(provider: WebhookProvider, eventId: string): Promise<boolean>;
  markEventProcessed(
    provider: WebhookProvider,
    eventId: string,
    type: string,
  ): Promise<void>;
  /**
   * Records a verified payment + upserts the donor.
   * Returns false when the providerRef already exists (duplicate delivery),
   * so callers skip side effects like receipt emails.
   */
  recordPaidDonation(input: RecordDonationInput): Promise<boolean>;
}

async function resolveCampaignId(slug: string): Promise<string | undefined> {
  const doc = await Campaign.findOne({ slug }).select("_id").lean();
  return doc?._id ? String(doc._id) : undefined;
}

async function resolveElephantId(slug: string): Promise<string | undefined> {
  const doc = await Elephant.findOne({ slug }).select("_id").lean();
  return doc?._id ? String(doc._id) : undefined;
}

export function createMongooseDonationStore(): DonationStore {
  return {
    async hasProcessedEvent(provider, eventId) {
      await dbConnect();
      const existing = await WebhookEvent.exists({ provider, eventId });
      return existing !== null;
    },

    async markEventProcessed(provider, eventId, type) {
      await dbConnect();
      await WebhookEvent.updateOne(
        { provider, eventId },
        { $setOnInsert: { provider, eventId, type, processedAt: new Date() } },
        { upsert: true },
      );
    },

    async recordPaidDonation(input) {
      await dbConnect();
      const email = input.donorEmail.toLowerCase();

      const donorSet: Record<string, unknown> = { locale: input.locale };
      if (input.donorName) donorSet.name = input.donorName;
      if (input.stripeCustomerId) donorSet.stripeCustomerId = input.stripeCustomerId;

      const donor = await Donor.findOneAndUpdate(
        { email },
        { $set: donorSet, $setOnInsert: { email } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );

      // First explicit consent wins; never overwrite an earlier consent date
      // and never set it from a renewal (spec §6: explicit tick only).
      if (input.newsletterConsent && !donor.newsletterConsentAt) {
        donor.newsletterConsentAt = new Date();
        await donor.save();
      }

      const campaignId = input.campaignSlug
        ? await resolveCampaignId(input.campaignSlug)
        : undefined;
      const elephantId = input.elephantSlug
        ? await resolveElephantId(input.elephantSlug)
        : undefined;

      try {
        await Donation.create({
          donorId: donor._id,
          campaignId,
          elephantId,
          amountMinor: input.amountMinor,
          currency: input.currency,
          baseAmountMinor: input.baseAmountMinor,
          frequency: input.frequency,
          provider: input.provider,
          providerRef: input.providerRef,
          subscriptionRef: input.subscriptionRef,
          // The webhook is the only writer: money is verified (spec §8).
          status: "paid",
          paidAt: new Date(),
        });
        return true;
      } catch (error) {
        // Unique index provider+providerRef: duplicate delivery, already recorded.
        if (
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          (error as { code?: number }).code === 11000
        ) {
          return false;
        }
        throw error;
      }
    },
  };
}
