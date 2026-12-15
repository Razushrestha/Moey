import { randomBytes } from "node:crypto";
import { dbConnect } from "@/lib/db/mongoose";
import { Campaign, Donation, Donor, Elephant } from "@/lib/db/models";
import { hasDatabase } from "@/lib/data/queries";
import { BASE_CURRENCY } from "@/lib/money";
import { DESIGNATION_LINKS } from "./config";
import type { DonationInput } from "./input";

/** Reference the donor copies into the bank transfer communication. */
export function createBankReference(): string {
  return `MOEY-${randomBytes(4).toString("hex").toUpperCase()}`;
}

/**
 * Records a bank gift as pending. It becomes paid only when someone
 * confirms the transfer arrived (Phase 6 admin) — never from this form.
 */
export async function saveBankPledge(
  input: DonationInput,
): Promise<
  { ok: true; reference: string } | { ok: false; reason: "no-db" | "error" }
> {
  if (!hasDatabase()) {
    return { ok: false, reason: "no-db" };
  }
  const reference = createBankReference();
  try {
    await dbConnect();
    const email = input.email.toLowerCase();
    const donor = await Donor.findOneAndUpdate(
      { email },
      {
        $set: { locale: input.locale, ...(input.name ? { name: input.name } : {}) },
        $setOnInsert: { email },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    if (input.newsletterConsent && !donor.newsletterConsentAt) {
      donor.newsletterConsentAt = new Date();
      await donor.save();
    }

    const links = DESIGNATION_LINKS[input.designation];
    const campaign = links.campaignSlug
      ? await Campaign.findOne({ slug: links.campaignSlug }).select("_id").lean()
      : null;
    const elephant = links.elephantSlug
      ? await Elephant.findOne({ slug: links.elephantSlug }).select("_id").lean()
      : null;

    await Donation.create({
      donorId: donor._id,
      campaignId: campaign?._id,
      elephantId: elephant?._id,
      amountMinor: input.amountMinor,
      currency: input.currency,
      baseAmountMinor:
        input.currency === BASE_CURRENCY ? input.amountMinor : undefined,
      frequency: "once",
      provider: "bank",
      providerRef: reference,
      status: "pending",
    });
    return { ok: true, reference };
  } catch (error) {
    console.error("[bank] failed to record a transfer pledge:", error);
    return { ok: false, reason: "error" };
  }
}
