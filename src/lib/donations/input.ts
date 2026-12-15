import { z } from "zod";
import { CURRENCIES, type Currency } from "@/lib/money";
import {
  DEFAULT_CUSTOM_MINIMUM_MINOR,
  DONATION_DESIGNATIONS,
  MAX_DONATION_MINOR,
} from "./config";

/*
 * Server-side validation of the donate form (never trust the browser).
 * Pure and framework-free so it is unit-testable without Next.js.
 */

const schema = z.object({
  frequency: z.enum(["once", "monthly"]),
  currency: z.enum(CURRENCIES),
  amountMinor: z
    .number({ error: "amountMinor must be a number" })
    .int()
    .positive()
    .max(MAX_DONATION_MINOR),
  designation: z.enum(DONATION_DESIGNATIONS),
  name: z.string().trim().min(1).max(200),
  email: z.email(),
  newsletterConsent: z.boolean(),
  locale: z.enum(["fr", "en"]),
});

export type DonationInput = z.infer<typeof schema>;

export type DonationField = "amount" | "name" | "email";

export type ParseDonationResult =
  | { ok: true; data: DonationInput }
  | { ok: false; fieldErrors: Partial<Record<DonationField, true>> };

/** Parses raw form strings (what a FormData POST delivers). */
export function parseDonationInput(raw: {
  frequency: unknown;
  currency: unknown;
  amountMinor: unknown;
  designation: unknown;
  name: unknown;
  email: unknown;
  newsletterConsent: unknown;
  locale: unknown;
}): ParseDonationResult {
  const parsed = schema.safeParse({
    frequency: raw.frequency,
    currency: raw.currency,
    amountMinor:
      typeof raw.amountMinor === "string" ? Number(raw.amountMinor) : raw.amountMinor,
    designation: raw.designation,
    name: raw.name,
    email: raw.email,
    newsletterConsent: raw.newsletterConsent === true || raw.newsletterConsent === "on",
    locale: raw.locale,
  });

  if (!parsed.success) {
    const fieldErrors: Partial<Record<DonationField, true>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "amountMinor" || field === "frequency" || field === "currency") {
        fieldErrors.amount = true;
      } else if (field === "name") {
        fieldErrors.name = true;
      } else if (field === "email") {
        fieldErrors.email = true;
      } else if (field === "designation" || field === "locale") {
        // Tampered hidden fields — surface as a generic amount error so the
        // form shows *something* without inventing a new message.
        fieldErrors.amount = true;
      }
    }
    return { ok: false, fieldErrors };
  }

  const minimum = DEFAULT_CUSTOM_MINIMUM_MINOR[parsed.data.currency as Currency];
  if (parsed.data.amountMinor < minimum) {
    return { ok: false, fieldErrors: { amount: true } };
  }

  return { ok: true, data: parsed.data };
}
