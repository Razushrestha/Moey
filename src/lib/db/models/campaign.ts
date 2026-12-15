import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { CURRENCY_VALUES, localizedStringSchema, minorUnitsField } from "./shared";

export const CAMPAIGN_STATUSES = ["draft", "active", "completed"] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];

const campaignSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    title: { type: localizedStringSchema, default: () => ({}) },
    body: { type: localizedStringSchema, default: () => ({}) },
    goalMinor: minorUnitsField,
    // Campaigns are tracked in a single base currency (CHF, spec §8).
    currency: {
      type: String,
      enum: CURRENCY_VALUES,
      default: "CHF",
      required: true,
    },
    // Raised via verified webhooks; updated in the same transaction as the
    // donation (spec §8). Refunds reduce it.
    raisedMinor: { ...minorUnitsField, default: 0 },
    // Gifts received outside the site, entered manually in admin.
    offlineRaisedMinor: { ...minorUnitsField, default: 0 },
    deadline: { type: Date },
    status: {
      type: String,
      enum: CAMPAIGN_STATUSES,
      default: "draft",
      required: true,
    },
    coverImage: { type: String, default: "" },
  },
  { timestamps: true },
);

export type Campaign = InferSchemaType<typeof campaignSchema>;

export const Campaign: Model<Campaign> =
  (models.Campaign as Model<Campaign> | undefined) ??
  model<Campaign>("Campaign", campaignSchema);
