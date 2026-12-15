import { z } from "zod";
import { CAMPAIGN_STATUSES } from "@/lib/db/models";
import { CURRENCIES } from "@/lib/money";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "invalid slug")
  .max(80);

const text = z.string().trim().max(20000);

export const elephantInputSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(1).max(120),
  storyFr: text,
  storyEn: text,
  needsFr: text,
  needsEn: text,
  videoUrl: z.union([z.literal(""), z.url()]),
  order: z.number().int().min(0).max(999),
  published: z.boolean(),
});

export const campaignInputSchema = z.object({
  slug: slugSchema,
  titleFr: text,
  titleEn: text,
  bodyFr: text,
  bodyEn: text,
  goalMinor: z.number().int().min(0).max(100_000_000),
  offlineRaisedMinor: z.number().int().min(0).max(100_000_000),
  currency: z.enum(CURRENCIES),
  status: z.enum(CAMPAIGN_STATUSES),
});

export const postInputSchema = z.object({
  slug: slugSchema,
  titleFr: text,
  titleEn: text,
  excerptFr: text,
  excerptEn: text,
  bodyFr: text,
  bodyEn: text,
  published: z.boolean(),
});

export const settingsInputSchema = z.object({
  email: z.union([z.literal(""), z.email()]),
  whatsapp: z.string().trim().regex(/^\d*$/),
  addressFr: text,
  addressEn: text,
  accountHolder: z.string().trim().max(200),
  iban: z.string().trim().max(42),
  bic: z.string().trim().max(20),
  bankName: z.string().trim().max(200),
  noteFr: text,
  noteEn: text,
});

export type ElephantInput = z.infer<typeof elephantInputSchema>;
export type CampaignInput = z.infer<typeof campaignInputSchema>;
export type PostInput = z.infer<typeof postInputSchema>;
export type SettingsInput = z.infer<typeof settingsInputSchema>;
