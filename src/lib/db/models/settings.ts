import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { CURRENCY_VALUES, localizedStringSchema, minorUnitsField } from "./shared";

/*
 * Singleton document (key = "global") holding everything editable in admin
 * settings (spec §7/§9): donation amounts + impact lines per currency,
 * major gifts, bank transfer details and contact details.
 */

const amountOptionSchema = new Schema(
  {
    amountMinor: minorUnitsField,
    impactLine: { type: localizedStringSchema, default: () => ({}) },
  },
  { _id: false },
);

const majorGiftSchema = new Schema(
  {
    amountMinor: minorUnitsField,
    currency: { type: String, enum: CURRENCY_VALUES, default: "USD" },
    impactLine: { type: localizedStringSchema, default: () => ({}) },
  },
  { _id: false },
);

const amountsByCurrencySchema = new Schema(
  {
    CHF: { type: [amountOptionSchema], default: [] },
    EUR: { type: [amountOptionSchema], default: [] },
    USD: { type: [amountOptionSchema], default: [] },
  },
  { _id: false },
);

const bankDetailsSchema = new Schema(
  {
    accountHolder: { type: String, default: "" },
    iban: { type: String, default: "" },
    bic: { type: String, default: "" },
    bankName: { type: String, default: "" },
    // Reference/note shown with the bank details, per language.
    note: { type: localizedStringSchema, default: () => ({}) },
  },
  { _id: false },
);

const contactDetailsSchema = new Schema(
  {
    email: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    address: { type: localizedStringSchema, default: () => ({}) },
  },
  { _id: false },
);

const settingsSchema = new Schema(
  {
    key: { type: String, default: "global", unique: true, immutable: true },
    monthlyAmounts: { type: amountsByCurrencySchema, default: () => ({}) },
    onceAmounts: { type: amountsByCurrencySchema, default: () => ({}) },
    // Major gifts, shown separately on the donate page (spec §6; USD).
    majorGifts: { type: [majorGiftSchema], default: [] },
    // Minimum for the custom amount field, per currency (spec §6).
    customMinimumMinor: {
      CHF: { ...minorUnitsField, default: 500 },
      EUR: { ...minorUnitsField, default: 500 },
      USD: { ...minorUnitsField, default: 500 },
    },
    bankDetails: { type: bankDetailsSchema, default: () => ({}) },
    contact: { type: contactDetailsSchema, default: () => ({}) },
  },
  { timestamps: true },
);

export type Settings = InferSchemaType<typeof settingsSchema>;
export const SETTINGS_KEY = "global";

export const Settings: Model<Settings> =
  (models.Settings as Model<Settings> | undefined) ??
  model<Settings>("Settings", settingsSchema);
