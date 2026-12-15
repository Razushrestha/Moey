import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const donorSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, default: "", trim: true },
    locale: { type: String, enum: ["fr", "en"], default: "fr" },
    // Sparse: many donors (PayPal/bank) never get a Stripe customer id.
    stripeCustomerId: { type: String, unique: true, sparse: true },
    // Set only when the donor explicitly ticks the newsletter box (spec §6).
    newsletterConsentAt: { type: Date },
  },
  { timestamps: true },
);

export type Donor = InferSchemaType<typeof donorSchema>;

export const Donor: Model<Donor> =
  (models.Donor as Model<Donor> | undefined) ?? model<Donor>("Donor", donorSchema);
