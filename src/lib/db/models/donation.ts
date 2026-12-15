import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { CURRENCY_VALUES, minorUnitsField } from "./shared";

export const DONATION_FREQUENCIES = ["once", "monthly"] as const;
export type DonationFrequency = (typeof DONATION_FREQUENCIES)[number];

export const DONATION_PROVIDERS = ["stripe", "paypal", "bank"] as const;
export type DonationProvider = (typeof DONATION_PROVIDERS)[number];

export const DONATION_STATUSES = [
  "pending",
  "paid",
  "failed",
  "refunded",
  "disputed",
] as const;
export type DonationStatus = (typeof DONATION_STATUSES)[number];

const donationSchema = new Schema(
  {
    donorId: { type: Schema.Types.ObjectId, ref: "Donor", required: true, index: true },
    campaignId: { type: Schema.Types.ObjectId, ref: "Campaign" },
    elephantId: { type: Schema.Types.ObjectId, ref: "Elephant" },
    // Amount charged, in the donation currency's minor units.
    amountMinor: minorUnitsField,
    currency: { type: String, enum: CURRENCY_VALUES, required: true },
    // Amount converted to the base currency (CHF) for campaign totals
    // (spec §8). Optional: set exactly for CHF donations; non-CHF conversions
    // come from Stripe balance transactions once the live account exists —
    // never from invented rates (TODO(client) FX, see docs/CONTENT-TODO.md).
    baseAmountMinor: { ...minorUnitsField, required: false },
    frequency: { type: String, enum: DONATION_FREQUENCIES, required: true },
    provider: { type: String, enum: DONATION_PROVIDERS, required: true },
    // Provider-side reference (Stripe session/payment intent, PayPal order,
    // manual reference for bank gifts).
    providerRef: { type: String, required: true },
    subscriptionRef: { type: String },
    status: {
      type: String,
      enum: DONATION_STATUSES,
      default: "pending",
      required: true,
      index: true,
    },
    // Set only when a verified webhook confirms the money (spec §8).
    paidAt: { type: Date },
  },
  { timestamps: true },
);

// Idempotency: one provider reference can only ever map to one donation (spec §7).
donationSchema.index({ provider: 1, providerRef: 1 }, { unique: true });

export type Donation = InferSchemaType<typeof donationSchema>;

export const Donation: Model<Donation> =
  (models.Donation as Model<Donation> | undefined) ??
  model<Donation>("Donation", donationSchema);
