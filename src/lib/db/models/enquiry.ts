import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const ENQUIRY_TYPES = ["contact", "visit", "volunteer"] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export const ENQUIRY_STATUSES = ["new", "in-progress", "done"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

const enquirySchema = new Schema(
  {
    type: { type: String, enum: ENQUIRY_TYPES, required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: "new",
      required: true,
    },
  },
  { timestamps: true },
);

export type Enquiry = InferSchemaType<typeof enquirySchema>;

export const Enquiry: Model<Enquiry> =
  (models.Enquiry as Model<Enquiry> | undefined) ??
  model<Enquiry>("Enquiry", enquirySchema);
