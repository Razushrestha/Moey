import type { Currency } from "@/lib/money";

/*
 * Donation configuration (spec §6).
 *
 * Amount presets come from the spec's USD defaults; CHF/EUR values are
 * provisional TODO(client) — the association must confirm them. Once the
 * Phase 6 admin configures amounts in the Settings document, those win
 * over these defaults (see fetchDonationSettings).
 */

export const DONATION_FREQUENCIES = ["once", "monthly"] as const;
export type DonationFrequency = (typeof DONATION_FREQUENCIES)[number];

/*
 * Where a donation goes. "general" = where the need is most urgent.
 * The elephant values double as "sponsor this elephant" (Phase 2/3 pages
 * link here with ?elephant=<slug> or ?designation=<value>).
 */
export const DONATION_DESIGNATIONS = [
  "general",
  "feed-day",
  "vet-care",
  "night-shelter",
  "lucky-kali",
  "begam-kali",
] as const;
export type DonationDesignation = (typeof DONATION_DESIGNATIONS)[number];

/** Maps a designation to the database records it funds (linked at webhook time). */
export const DESIGNATION_LINKS: Record<
  DonationDesignation,
  { campaignSlug?: string; elephantSlug?: string }
> = {
  general: {},
  "feed-day": {},
  "vet-care": {},
  "night-shelter": { campaignSlug: "night-shelter" },
  "lucky-kali": { elephantSlug: "lucky-kali" },
  "begam-kali": { elephantSlug: "begam-kali" },
};

/** Spec §6 USD defaults. CHF/EUR are provisional — TODO(client) confirm. */
export const DEFAULT_MONTHLY_AMOUNTS: Record<Currency, number[]> = {
  USD: [1500, 3000, 6000],
  CHF: [1500, 3000, 6000], // TODO(client): confirm CHF monthly presets
  EUR: [1500, 3000, 6000], // TODO(client): confirm EUR monthly presets
};

export const DEFAULT_ONCE_AMOUNTS: Record<Currency, number[]> = {
  USD: [3300, 10000, 50000],
  CHF: [3300, 10000, 50000], // TODO(client): confirm CHF one-off presets
  EUR: [3300, 10000, 50000], // TODO(client): confirm EUR one-off presets
};

/** Minimum for the custom amount field, per currency (spec §6). */
export const DEFAULT_CUSTOM_MINIMUM_MINOR: Record<Currency, number> = {
  CHF: 500,
  EUR: 500,
  USD: 500,
};

/** Sanity ceiling for a single online donation (guard, not a fact). */
export const MAX_DONATION_MINOR = 10_000_000;

/*
 * Major gifts shown on the homepage and donate page (spec §6, USD, from
 * the association's current donate page). Keys map to the Home.amounts
 * translation namespace. TODO(client): confirm every line.
 */
export const MAJOR_GIFT_DEFAULTS = [
  { amountMinor: 3300, key: "feedDay" },
  { amountMinor: 10000, key: "vet" },
  { amountMinor: 20000, key: "tools" },
  { amountMinor: 100000, key: "supplements" },
  { amountMinor: 100000, key: "monthFood" },
  { amountMinor: 200000, key: "security" },
  { amountMinor: 250000, key: "soilSand" },
  { amountMinor: 1200000, key: "yearFood" },
] as const;
