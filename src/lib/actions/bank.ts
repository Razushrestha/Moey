"use server";

import { saveBankPledge } from "@/lib/donations/bank";
import { parseDonationInput, type DonationField } from "@/lib/donations/input";
import { allowRequest, isHoneypotFilled } from "@/lib/security/request";

/*
 * "I am sending a bank transfer" — records a PENDING donation with a
 * reference the donor puts on the transfer. It is not a payment and must
 * not send a receipt. Without a database the form says so.
 */

export type BankPledgeState = {
  status: "idle" | "invalid" | "success" | "unavailable" | "limited" | "error";
  reference?: string;
  fieldErrors?: Partial<Record<DonationField, true>>;
};

export async function pledgeBankTransfer(
  _previous: BankPledgeState,
  formData: FormData,
): Promise<BankPledgeState> {
  if (isHoneypotFilled(formData)) {
    return { status: "success" };
  }
  if (!(await allowRequest("bank"))) {
    return { status: "limited" };
  }
  const parsed = parseDonationInput({
    frequency: "once",
    currency: formData.get("currency"),
    amountMinor: formData.get("amountMinor"),
    designation: formData.get("designation"),
    name: formData.get("name"),
    email: formData.get("email"),
    newsletterConsent: formData.get("newsletterConsent"),
    locale: formData.get("locale"),
  });
  if (!parsed.ok) {
    return { status: "invalid", fieldErrors: parsed.fieldErrors };
  }

  const result = await saveBankPledge(parsed.data);
  if (result.ok) {
    return { status: "success", reference: result.reference };
  }
  return { status: result.reason === "no-db" ? "unavailable" : "error" };
}
