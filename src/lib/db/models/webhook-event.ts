import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DONATION_PROVIDERS } from "./donation";

/*
 * Every verified webhook is recorded before processing, so a retried
 * delivery is a no-op (spec §8: handlers are idempotent).
 */
const webhookEventSchema = new Schema(
  {
    provider: { type: String, enum: DONATION_PROVIDERS, required: true },
    eventId: { type: String, required: true },
    type: { type: String, required: true },
    processedAt: { type: Date, default: Date.now, required: true },
  },
  { timestamps: true },
);

webhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });

export type WebhookEvent = InferSchemaType<typeof webhookEventSchema>;

export const WebhookEvent: Model<WebhookEvent> =
  (models.WebhookEvent as Model<WebhookEvent> | undefined) ??
  model<WebhookEvent>("WebhookEvent", webhookEventSchema);
