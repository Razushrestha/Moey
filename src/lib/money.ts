/*
 * Money helpers (spec §7).
 *
 * All money is stored as INTEGER minor units (centimes/rappen/cents) plus an
 * ISO currency code. CHF, EUR and USD are all 2-decimal currencies, so
 * dividing by 100 is exact for display purposes.
 */

export const CURRENCIES = ["CHF", "EUR", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Campaign totals are tracked in CHF (spec §8). */
export const BASE_CURRENCY: Currency = "CHF";

export function isCurrency(value: unknown): value is Currency {
  return (
    typeof value === "string" && (CURRENCIES as readonly string[]).includes(value)
  );
}

/** Throws unless `value` is a non-negative integer amount in minor units. */
export function assertMinorUnits(value: number, field = "amount"): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(
      `${field} must be a non-negative integer in minor units, got ${value}`,
    );
  }
}

/** Formats minor units for display, e.g. 3300 CHF in fr-CH → "33.00 CHF". */
export function formatMoney(
  amountMinor: number,
  currency: Currency,
  locale: string,
): string {
  assertMinorUnits(amountMinor);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amountMinor / 100);
}
