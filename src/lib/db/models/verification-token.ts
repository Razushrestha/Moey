import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** One-time magic-link tokens for Auth.js (hashed by Auth.js before storage). */
const verificationTokenSchema = new Schema({
  identifier: { type: String, required: true },
  token: { type: String, required: true },
  expires: { type: Date, required: true },
});

verificationTokenSchema.index({ identifier: 1, token: 1 }, { unique: true });

export type VerificationTokenDoc = InferSchemaType<typeof verificationTokenSchema>;

export const VerificationToken: Model<VerificationTokenDoc> =
  (models.VerificationToken as Model<VerificationTokenDoc> | undefined) ??
  model<VerificationTokenDoc>("VerificationToken", verificationTokenSchema);
