import { NextResponse } from "next/server";
import { getAppEnv } from "@/lib/env";
import { capturePaypalOrder } from "@/lib/donations/paypal";

/*
 * PayPal sends the donor back here after approval. One-off orders are
 * captured (that is what actually takes the money). The donation record
 * is NOT written here — the verified webhook does that. This route only
 * decides which honest thank-you state to show.
 */

export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "fr" ? "fr" : "en";

  let baseUrl: string;
  try {
    baseUrl = getAppEnv().NEXT_PUBLIC_BASE_URL;
  } catch {
    return NextResponse.json({ error: "App URL is not configured" }, { status: 500 });
  }

  const thankYou = (paypal: string) =>
    NextResponse.redirect(`${baseUrl}/${locale}/thank-you?paypal=${paypal}`);

  const subscriptionId = url.searchParams.get("subscription_id");
  if (subscriptionId) {
    // The first charge arrives as PAYMENT.SALE.COMPLETED; nothing to capture.
    return thankYou("accepted");
  }

  const orderId = url.searchParams.get("token");
  if (!orderId) {
    return thankYou("unknown");
  }

  const capture = await capturePaypalOrder(orderId);
  return thankYou(capture === "failed" ? "incomplete" : "accepted");
}
