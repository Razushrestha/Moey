"use server";

import { createCheckoutSession, type DonateState } from "./donate";
import { createPaypalCheckout } from "./paypal";

/** One donate form, two providers: the clicked button sets `provider`. */
export async function startDonation(
  previous: DonateState,
  formData: FormData,
): Promise<DonateState> {
  if (formData.get("provider") === "paypal") {
    return createPaypalCheckout(previous, formData);
  }
  return createCheckoutSession(previous, formData);
}
