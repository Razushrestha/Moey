import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const ADMIN_ROLES = ["owner", "editor"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

// Allowlist for the admin magic-link sign-in (spec §3/§9): only emails
// present in this collection can sign in to /admin.
const adminSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: { type: String, enum: ADMIN_ROLES, default: "editor", required: true },
  },
  { timestamps: true },
);

export type Admin = InferSchemaType<typeof adminSchema>;

export const Admin: Model<Admin> =
  (models.Admin as Model<Admin> | undefined) ?? model<Admin>("Admin", adminSchema);
