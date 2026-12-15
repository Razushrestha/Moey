import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const ANALYTICS_EVENTS = [
  "donate_click",
  "checkout_start",
  "donation_completed",
] as const;
export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

const analyticsEventSchema = new Schema(
  {
    event: { type: String, enum: ANALYTICS_EVENTS, required: true, index: true },
    locale: { type: String, enum: ["fr", "en"], required: true },
    path: { type: String, default: "" },
    utmSource: { type: String },
    utmMedium: { type: String },
    utmCampaign: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export type AnalyticsEvent = InferSchemaType<typeof analyticsEventSchema>;

export const AnalyticsEvent: Model<AnalyticsEvent> =
  (models.AnalyticsEvent as Model<AnalyticsEvent> | undefined) ??
  model<AnalyticsEvent>("AnalyticsEvent", analyticsEventSchema);
