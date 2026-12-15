import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { localizedStringSchema } from "./shared";

const elephantSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    story: { type: localizedStringSchema, default: () => ({}) },
    needs: { type: localizedStringSchema, default: () => ({}) },
    // Cloudinary public IDs or URLs (spec §3).
    photos: { type: [String], default: [] },
    videoUrl: { type: String, default: "" },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type Elephant = InferSchemaType<typeof elephantSchema>;

export const Elephant: Model<Elephant> =
  (models.Elephant as Model<Elephant> | undefined) ??
  model<Elephant>("Elephant", elephantSchema);
