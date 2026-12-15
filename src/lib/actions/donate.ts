"use server";

import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getAppEnv } from "@/lib/env";
import { getStripe } from "@/lib/donations/stripe";
import { DESIGNATION_LINKS } from "@/lib/donations/config";
import { parseDonationInput, type DonationField } from "@/lib/donations/input";
import { readConsentedUtm, recordAnalytics } from "@/lib/analytics/record";

/*
 * Donate form action (spec §6/§8): validates server-side, then creates a
 * Stripe Checkout Session (hosted page — card details never touch our
 * servers) and redirects. Without Stripe keys the donor gets an honest
 * "payments not configured" state, never a fake success.
 */

export type DonateState = {
  status: "idle" | "invalid" | "unavailable" | "limited" | "error";
  fieldErrors?: Partial<Record<DonationField, true>>;
};

export async function createCheckoutSession(
  _previous: DonateState,
  formData: FormData,
): Promise<DonateState> {
  const parsed = parseDonationInput({
    frequency: formData.get("frequency"),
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
  const input = parsed.data;
  const utm = await readConsentedUtm();
  await recordAnalytics({
    event: "checkout_start",
    locale: input.locale,
    path: `/${input.locale}/donate`,
    ...utm,
  });

  let stripe;
  try {
    stripe = getStripe();
  } catch {
    return { status: "unavailable" };
  }

  let baseUrl: string;
  try {
    baseUrl = getAppEnv().NEXT_PUBLIC_BASE_URL;
  } catch {
    // Stripe is configured but the base URL is not — a real misconfiguration.
    return { status: "error" };
  }

  const t = await getTranslations({ locale: input.locale, namespace: "DonateForm" });
  const designationLabel = t(`designations.${input.designation}`);
  const productName =
    input.frequency === "monthly"
      ? `Association Moey — ${t("productMonthly", { designation: designationLabel })}`
      : `Association Moey — ${designationLabel}`;

  // Snapshot into session + subscription metadata: the webhook rebuilds the
  // donation from these values (renewal invoices carry the subscription's
  // metadata snapshot).
  const metadata = {
    frequency: input.frequency,
    designation: input.designation,
    locale: input.locale,
    donorName: input.name,
    newsletterConsent: input.newsletterConsent ? "yes" : "no",
    campaignSlug: DESIGNATION_LINKS[input.designation].campaignSlug ?? "",
    elephantSlug: DESIGNATION_LINKS[input.designation].elephantSlug ?? "",
    utmSource: utm.utmSource ?? "",
    utmMedium: utm.utmMedium ?? "",
    utmCampaign: utm.utmCampaign ?? "",
  };

  let checkoutUrl: string | null;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: input.frequency === "monthly" ? "subscription" : "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: input.currency.toLowerCase(),
            unit_amount: input.amountMinor,
            product_data: { name: productName },
            ...(input.frequency === "monthly"
              ? { recurring: { interval: "month" as const } }
              : {}),
          },
        },
      ],
      customer_email: input.email,
      locale: input.locale,
      success_url: `${baseUrl}/${input.locale}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/${input.locale}/donate?cancelled=1`,
      metadata,
      ...(input.frequency === "monthly"
        ? { subscription_data: { metadata } }
        : { payment_intent_data: { metadata } }),
    });
    checkoutUrl = session.url;
  } catch (error) {
    console.error("[donate] failed to create Stripe Checkout session:", error);
    return { status: "error" };
  }

  if (!checkoutUrl) {
    return { status: "error" };
  }
  // redirect() throws NEXT_REDIRECT on purpose — keep it outside try/catch.
  redirect(checkoutUrl);
}
