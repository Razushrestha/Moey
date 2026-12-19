"use server";

import { redirect } from "next/navigation";
import { createCheckoutSession, type DonateState } from "./donate";
import { createPaypalCheckout } from "./paypal";
import { allowRequest, isHoneypotFilled } from "@/lib/security/request";

/** One donate form, two providers: the clicked button sets `provider`. */
export async function startDonation(
  previous: DonateState,
  formData: FormData,
): Promise<DonateState> {
  if (isHoneypotFilled(formData)) {
    const locale = formData.get("locale") === "fr" ? "fr" : "en";
    redirect(`/${locale}/thank-you`);
  }
  if (!(await allowRequest("donate"))) {
    return { status: "limited" };
  }
  if (formData.get("provider") === "paypal") {
    return createPaypalCheckout(previous, formData);
  }
  return createCheckoutSession(previous, formData);
}
