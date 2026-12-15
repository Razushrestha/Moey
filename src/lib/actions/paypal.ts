"use server";

import { redirect } from "next/navigation";
import { getAppEnv, getPaypalEnv } from "@/lib/env";
import { minorToMajor } from "@/lib/donations/major-units";
import {
  approvalUrl,
  getCatalogProductId,
  paypalRequest,
} from "@/lib/donations/paypal";
import { encodePaypalMeta } from "@/lib/donations/paypal-meta";
import { parseDonationInput } from "@/lib/donations/input";
import { readConsentedUtm, recordAnalytics } from "@/lib/analytics/record";
import type { DonateState } from "./donate";

/*
 * Creates a PayPal order (one-off) or subscription (monthly) and redirects
 * to PayPal's approval page. The donation itself is written later, by the
 * verified webhook — this action only starts the payment.
 */

interface CreatedOrder {
  links?: { rel: string; href: string }[];
}

export async function createPaypalCheckout(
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
  const utm = await readConsentedUtm();
  await recordAnalytics({
    event: "checkout_start",
    locale: parsed.data.locale,
    path: `/${parsed.data.locale}/donate`,
    ...utm,
  });
  const input = parsed.data;

  try {
    getPaypalEnv();
  } catch {
    return { status: "unavailable" };
  }

  let baseUrl: string;
  try {
    baseUrl = getAppEnv().NEXT_PUBLIC_BASE_URL;
  } catch {
    return { status: "error" };
  }

  const customId = encodePaypalMeta({
    locale: input.locale,
    frequency: input.frequency,
    designation: input.designation,
    newsletterConsent: input.newsletterConsent,
    email: input.email,
    name: input.name,
  });
  const value = minorToMajor(input.amountMinor);
  const returnUrl = `${baseUrl}/api/paypal/return?locale=${input.locale}`;
  const cancelUrl = `${baseUrl}/${input.locale}/donate?cancelled=1`;

  let approve: string | null;
  try {
    if (input.frequency === "once") {
      const order = await paypalRequest<CreatedOrder>("/v2/checkout/orders", {
        method: "POST",
        body: JSON.stringify({
          intent: "CAPTURE",
          purchase_units: [
            {
              custom_id: customId,
              description: "Association Moey",
              amount: { currency_code: input.currency, value },
            },
          ],
          payment_source: {
            paypal: {
              experience_context: {
                brand_name: "Association Moey",
                shipping_preference: "NO_SHIPPING",
                user_action: "PAY_NOW",
                return_url: returnUrl,
                cancel_url: cancelUrl,
                locale: input.locale === "fr" ? "fr-FR" : "en-US",
              },
            },
          },
        }),
      });
      approve = approvalUrl(order.links);
    } else {
      const productId = await getCatalogProductId();
      const plan = await paypalRequest<{ id: string }>("/v1/billing/plans", {
        method: "POST",
        body: JSON.stringify({
          product_id: productId,
          name: `Association Moey monthly ${value} ${input.currency}`,
          billing_cycles: [
            {
              tenure_type: "REGULAR",
              sequence: 1,
              total_cycles: 0,
              frequency: { interval_unit: "MONTH", interval_count: 1 },
              pricing_scheme: {
                fixed_price: { currency_code: input.currency, value },
              },
            },
          ],
          payment_preferences: { auto_bill_outstanding: true },
        }),
      });
      const [given, ...rest] = input.name.split(" ");
      const subscription = await paypalRequest<CreatedOrder>(
        "/v1/billing/subscriptions",
        {
          method: "POST",
          body: JSON.stringify({
            plan_id: plan.id,
            custom_id: customId,
            subscriber: {
              email_address: input.email,
              name: { given_name: given, surname: rest.join(" ") || "-" },
            },
            application_context: {
              brand_name: "Association Moey",
              shipping_preference: "NO_SHIPPING",
              user_action: "SUBSCRIBE_NOW",
              return_url: returnUrl,
              cancel_url: cancelUrl,
              locale: input.locale === "fr" ? "fr-FR" : "en-US",
            },
          }),
        },
      );
      approve = approvalUrl(subscription.links);
    }
  } catch (error) {
    console.error("[paypal] failed to start checkout:", error);
    return { status: "error" };
  }

  if (!approve) {
    return { status: "error" };
  }
  redirect(approve);
}
