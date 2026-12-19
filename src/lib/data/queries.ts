import { dbConnect } from "@/lib/db/mongoose";
import {
  Campaign,
  Elephant,
  Enquiry,
  Post,
  Settings,
  SETTINGS_KEY,
  type EnquiryType,
} from "@/lib/db/models";
import {
  seedCampaigns,
  seedContact,
  seedElephants,
} from "@/lib/content/seed";
import { officialPosts } from "@/lib/content/wordpress";
import {
  DEFAULT_CUSTOM_MINIMUM_MINOR,
  DEFAULT_MONTHLY_AMOUNTS,
  DEFAULT_ONCE_AMOUNTS,
} from "@/lib/donations/config";
import { CURRENCIES, type Currency } from "@/lib/money";
import type {
  AmountOptionView,
  CampaignView,
  BankDetailsView,
  ContactSettingsView,
  DonationSettingsView,
  ElephantView,
  PostView,
} from "./types";

/*
 * Plain data queries (no caching directives — those live in cached.ts, so
 * this module stays unit-testable outside Next.js).
 *
 * Without MONGODB_URI, queries use local content. With MongoDB configured,
 * published CMS posts are merged with the official archive.
 */

export function hasDatabase(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function toElephantView(doc: any): ElephantView {
  return {
    slug: doc.slug,
    name: doc.name,
    story: { fr: doc.story?.fr ?? "", en: doc.story?.en ?? "" },
    needs: { fr: doc.needs?.fr ?? "", en: doc.needs?.en ?? "" },
    photos: doc.photos ?? [],
    videoUrl: doc.videoUrl ?? "",
    order: doc.order ?? 0,
  };
}

function toCampaignView(doc: any): CampaignView {
  return {
    slug: doc.slug,
    title: { fr: doc.title?.fr ?? "", en: doc.title?.en ?? "" },
    body: { fr: doc.body?.fr ?? "", en: doc.body?.en ?? "" },
    goalMinor: doc.goalMinor ?? 0,
    currency: doc.currency ?? "CHF",
    raisedMinor: doc.raisedMinor ?? 0,
    offlineRaisedMinor: doc.offlineRaisedMinor ?? 0,
    deadline: doc.deadline ? new Date(doc.deadline).toISOString() : null,
    status: doc.status ?? "draft",
    coverImage: doc.coverImage ?? "",
  };
}

function toPostView(doc: any): PostView {
  return {
    slug: doc.slug,
    title: { fr: doc.title?.fr ?? "", en: doc.title?.en ?? "" },
    excerpt: { fr: doc.excerpt?.fr ?? "", en: doc.excerpt?.en ?? "" },
    body: { fr: doc.body?.fr ?? "", en: doc.body?.en ?? "" },
    cover: doc.cover ?? "",
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function fetchElephants(): Promise<ElephantView[]> {
  if (!hasDatabase()) return seedElephants;
  await dbConnect();
  const docs = await Elephant.find({ published: true }).sort({ order: 1 }).lean();
  return docs.map(toElephantView);
}

export async function fetchElephantBySlug(
  slug: string,
): Promise<ElephantView | null> {
  if (!hasDatabase()) {
    return seedElephants.find((elephant) => elephant.slug === slug) ?? null;
  }
  await dbConnect();
  const doc = await Elephant.findOne({ slug, published: true }).lean();
  return doc ? toElephantView(doc) : null;
}

/** Campaigns visible to visitors: active or completed, never drafts. */
export async function fetchCampaigns(): Promise<CampaignView[]> {
  if (!hasDatabase()) return seedCampaigns;
  await dbConnect();
  const docs = await Campaign.find({ status: { $ne: "draft" } })
    .sort({ createdAt: -1 })
    .lean();
  return docs.map(toCampaignView);
}

export async function fetchCampaignBySlug(
  slug: string,
): Promise<CampaignView | null> {
  if (!hasDatabase()) {
    return seedCampaigns.find((campaign) => campaign.slug === slug) ?? null;
  }
  await dbConnect();
  const doc = await Campaign.findOne({ slug, status: { $ne: "draft" } }).lean();
  return doc ? toCampaignView(doc) : null;
}

const archivedPosts = new Map(officialPosts.map((post) => [post.slug, post]));

export async function fetchPublishedPosts(): Promise<PostView[]> {
  if (!hasDatabase()) return officialPosts;
  await dbConnect();
  const docs = await Post.find({
    $or: [
      { publishedAt: { $ne: null } },
      { slug: { $in: [...archivedPosts.keys()] } },
    ],
  }).lean();
  // A CMS entry takes precedence even if an editor has unpublished it.
  const overridden = new Set(docs.map((post) => post.slug));
  return [
    ...docs.filter((post) => post.publishedAt).map(toPostView),
    ...officialPosts.filter((post) => !overridden.has(post.slug)),
  ].sort((a, b) =>
    (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || a.slug.localeCompare(b.slug),
  );
}

export async function fetchPostBySlug(slug: string): Promise<PostView | null> {
  const archived = archivedPosts.get(slug) ?? null;
  if (!hasDatabase()) return archived;
  await dbConnect();
  const doc = await Post.findOne({ slug }).lean();
  if (!doc) return archived;
  return doc.publishedAt ? toPostView(doc) : null;
}

export async function fetchContactSettings(): Promise<ContactSettingsView> {
  if (!hasDatabase()) return seedContact;
  await dbConnect();
  const doc = await Settings.findOne({ key: SETTINGS_KEY }).lean();
  if (!doc) return seedContact;
  return {
    email: doc.contact?.email ?? "",
    whatsapp: doc.contact?.whatsapp ?? "",
    address: {
      fr: doc.contact?.address?.fr ?? "",
      en: doc.contact?.address?.en ?? "",
    },
  };
}

const defaultAmountsView = (amounts: number[]): AmountOptionView[] =>
  amounts.map((amountMinor) => ({ amountMinor, impactLine: { fr: "", en: "" } }));

/*
 * Donate-page amounts: the Settings document wins once admin configures it
 * (Phase 6); until then the spec §6 defaults apply. Per currency, an empty
 * configured list falls back to the defaults so a partially configured
 * document never breaks the form.
 */
export async function fetchDonationSettings(): Promise<DonationSettingsView> {
  const fallback: DonationSettingsView = {
    monthlyAmounts: {
      CHF: defaultAmountsView(DEFAULT_MONTHLY_AMOUNTS.CHF),
      EUR: defaultAmountsView(DEFAULT_MONTHLY_AMOUNTS.EUR),
      USD: defaultAmountsView(DEFAULT_MONTHLY_AMOUNTS.USD),
    },
    onceAmounts: {
      CHF: defaultAmountsView(DEFAULT_ONCE_AMOUNTS.CHF),
      EUR: defaultAmountsView(DEFAULT_ONCE_AMOUNTS.EUR),
      USD: defaultAmountsView(DEFAULT_ONCE_AMOUNTS.USD),
    },
    customMinimumMinor: { ...DEFAULT_CUSTOM_MINIMUM_MINOR },
  };

  if (!hasDatabase()) return fallback;
  await dbConnect();
  const doc = await Settings.findOne({ key: SETTINGS_KEY }).lean();
  if (!doc) return fallback;

  const resolve = (
    configured: { amountMinor: number; impactLine?: { fr?: string; en?: string } }[] | undefined,
    defaults: number[],
  ): AmountOptionView[] =>
    configured && configured.length > 0
      ? configured.map((option) => ({
          amountMinor: option.amountMinor,
          impactLine: {
            fr: option.impactLine?.fr ?? "",
            en: option.impactLine?.en ?? "",
          },
        }))
      : defaultAmountsView(defaults);

  const perCurrency = (
    source: Record<Currency, { amountMinor: number }[] | undefined> | undefined,
    defaults: Record<Currency, number[]>,
  ): Record<Currency, AmountOptionView[]> =>
    Object.fromEntries(
      CURRENCIES.map((currency) => [
        currency,
        resolve(source?.[currency], defaults[currency]),
      ]),
    ) as Record<Currency, AmountOptionView[]>;

  return {
    monthlyAmounts: perCurrency(doc.monthlyAmounts, DEFAULT_MONTHLY_AMOUNTS),
    onceAmounts: perCurrency(doc.onceAmounts, DEFAULT_ONCE_AMOUNTS),
    customMinimumMinor: {
      CHF: doc.customMinimumMinor?.CHF ?? DEFAULT_CUSTOM_MINIMUM_MINOR.CHF,
      EUR: doc.customMinimumMinor?.EUR ?? DEFAULT_CUSTOM_MINIMUM_MINOR.EUR,
      USD: doc.customMinimumMinor?.USD ?? DEFAULT_CUSTOM_MINIMUM_MINOR.USD,
    },
  };
}

const emptyBankDetails: BankDetailsView = {
  accountHolder: "",
  iban: "",
  bic: "",
  bankName: "",
  note: { fr: "", en: "" },
};

/** Bank details for the donate page. Empty until the association fills Settings. */
export async function fetchBankDetails(): Promise<BankDetailsView> {
  if (!hasDatabase()) return emptyBankDetails;
  await dbConnect();
  const doc = await Settings.findOne({ key: SETTINGS_KEY }).lean();
  const bank = doc?.bankDetails;
  if (!bank?.iban) return emptyBankDetails;
  return {
    accountHolder: bank.accountHolder ?? "",
    iban: bank.iban ?? "",
    bic: bank.bic ?? "",
    bankName: bank.bankName ?? "",
    note: { fr: bank.note?.fr ?? "", en: bank.note?.en ?? "" },
  };
}

export async function saveEnquiryRecord(input: {
  type: EnquiryType;
  name: string;
  email: string;
  message: string;
}): Promise<{ ok: boolean; reason?: "no-db" | "error" }> {
  if (!hasDatabase()) {
    return { ok: false, reason: "no-db" };
  }
  try {
    await dbConnect();
    await Enquiry.create(input);
    return { ok: true };
  } catch {
    return { ok: false, reason: "error" };
  }
}
