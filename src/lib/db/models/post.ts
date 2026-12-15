import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { localizedStringSchema } from "./shared";

const postSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    title: { type: localizedStringSchema, default: () => ({}) },
    excerpt: { type: localizedStringSchema, default: () => ({}) },
    body: { type: localizedStringSchema, default: () => ({}) },
    cover: { type: String, default: "" },
    // A post is public once publishedAt is set (spec §9: non-technical
    // users must be able to publish news in both languages).
    publishedAt: { type: Date, index: true },
  },
  { timestamps: true },
);

export type Post = InferSchemaType<typeof postSchema>;

export const Post: Model<Post> =
  (models.Post as Model<Post> | undefined) ?? model<Post>("Post", postSchema);
