import type { Currency } from "@/lib/money";
import type { LocalizedString } from "@/lib/db/models";
import type { OfficialBlock } from "@/lib/content/wordpress";

/*
 * JSON-safe view DTOs returned by the data layer (spec §7 models mapped for
 * rendering: ObjectIds removed, Dates as ISO strings). Both the MongoDB
 * queries and the seed fallback return these shapes.
 */

export interface ElephantView {
  slug: string;
  name: string;
  story: LocalizedString;
  needs: LocalizedString;
  photos: string[];
  videoUrl: string;
  order: number;
}

export type CampaignStatusView = "draft" | "active" | "completed";

export interface CampaignView {
  slug: string;
  title: LocalizedString;
  body: LocalizedString;
  goalMinor: number;
  currency: Currency;
  raisedMinor: number;
  offlineRaisedMinor: number;
  deadline: string | null;
  status: CampaignStatusView;
  coverImage: string;
}

export interface PostView {
  slug: string;
  title: LocalizedString;
  excerpt: LocalizedString;
  body: LocalizedString;
  cover: string;
  publishedAt: string | null;
  officialContent?: OfficialBlock[];
  isExcerptOnly?: boolean;
}

export interface ContactSettingsView {
  email: string;
  whatsapp: string;
  address: LocalizedString;
}

export interface AmountOptionView {
  amountMinor: number;
  impactLine: LocalizedString;
}

export interface BankDetailsView {
  accountHolder: string;
  beneficiaryAddress?: string;
  accountNumber?: string;
  iban: string;
  bic: string;
  bankName: string;
  bankAddress?: string;
  note: LocalizedString;
}

/** Donate-page amounts: Settings document when configured, spec §6 defaults otherwise. */
export interface DonationSettingsView {
  monthlyAmounts: Record<Currency, AmountOptionView[]>;
  onceAmounts: Record<Currency, AmountOptionView[]>;
  customMinimumMinor: Record<Currency, number>;
}
