import { Schema } from "mongoose";
import { CURRENCIES } from "@/lib/money";

/** Every visitor-facing content field is bilingual (spec §7). */
export interface LocalizedString {
  fr: string;
  en: string;
}

export const localizedStringSchema = new Schema<LocalizedString>(
  {
    fr: { type: String, default: "", trim: true },
    en: { type: String, default: "", trim: true },
  },
  { _id: false },
);

export const CURRENCY_VALUES = [...CURRENCIES];

/** Schema field for money: non-negative integer minor units (spec §7). */
export const minorUnitsField = {
  type: Number,
  required: true,
  validate: {
    validator: Number.isInteger,
    message: "{PATH} must be an integer amount in minor units",
  },
} as const;
