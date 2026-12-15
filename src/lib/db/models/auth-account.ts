import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** Auth.js account link (email provider). The allowlist itself stays on Admin. */
const authAccountSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    type: { type: String, required: true },
    provider: { type: String, required: true },
    providerAccountId: { type: String, required: true },
  },
  { timestamps: true },
);

authAccountSchema.index({ provider: 1, providerAccountId: 1 }, { unique: true });

export type AuthAccountDoc = InferSchemaType<typeof authAccountSchema>;

export const AuthAccount: Model<AuthAccountDoc> =
  (models.AuthAccount as Model<AuthAccountDoc> | undefined) ??
  model<AuthAccountDoc>("AuthAccount", authAccountSchema);
