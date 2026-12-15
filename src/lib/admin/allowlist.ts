import { z } from "zod";

/** Parses ADMIN_SEED_EMAILS into unique, valid, lowercased addresses. */
export function parseSeedEmails(raw: string | undefined): string[] {
  if (!raw) return [];
  const emails = raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter((email) => z.email().safeParse(email).success);
  return [...new Set(emails)];
}
