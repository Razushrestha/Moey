import {
  DONATION_DESIGNATIONS,
  type DonationDesignation,
  type DonationFrequency,
} from "./config";

/*
 * PayPal custom_id is capped at 127 characters and is the only field the
 * webhook can rely on to rebuild a donation (the browser return is not
 * trusted). Name, then email, are shortened until the JSON fits.
 */

const MAX_LENGTH = 127;

export interface PaypalMeta {
  locale: "fr" | "en";
  frequency: DonationFrequency;
  designation: DonationDesignation;
  newsletterConsent: boolean;
  email: string;
  name: string;
}

function isDesignation(value: string): value is DonationDesignation {
  return (DONATION_DESIGNATIONS as readonly string[]).includes(value);
}

export function encodePaypalMeta(meta: PaypalMeta): string {
  let name = meta.name;
  let email = meta.email;
  const build = () =>
    JSON.stringify({
      l: meta.locale,
      f: meta.frequency === "monthly" ? "m" : "o",
      d: meta.designation,
      c: meta.newsletterConsent ? "1" : "0",
      e: email,
      n: name,
    });

  let encoded = build();
  while (encoded.length > MAX_LENGTH && name.length > 0) {
    name = name.slice(0, -1);
    encoded = build();
  }
  while (encoded.length > MAX_LENGTH && email.length > 0) {
    email = email.slice(0, -1);
    encoded = build();
  }
  return encoded;
}

export function decodePaypalMeta(value: unknown): PaypalMeta | null {
  if (typeof value !== "string") return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const record = parsed as Record<string, unknown>;
  if (record.l !== "fr" && record.l !== "en") return null;
  if (record.f !== "o" && record.f !== "m") return null;
  if (typeof record.d !== "string" || !isDesignation(record.d)) return null;
  if (typeof record.e !== "string" || !record.e.includes("@")) return null;
  return {
    locale: record.l,
    frequency: record.f === "m" ? "monthly" : "once",
    designation: record.d,
    newsletterConsent: record.c === "1",
    email: record.e,
    name: typeof record.n === "string" ? record.n : "",
  };
}
