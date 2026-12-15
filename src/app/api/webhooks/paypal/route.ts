import { NextResponse } from "next/server";
import { hasDatabase } from "@/lib/data/queries";
import { getPaypalEnv } from "@/lib/env";
import { handlePaypalEvent, type PaypalEvent } from "@/lib/donations/paypal-webhook";
import { paypalRequest } from "@/lib/donations/paypal";
import { createMongooseDonationStore } from "@/lib/donations/store";
import { sendReceiptEmail } from "@/lib/email/receipt";

/*
 * PayPal webhook (spec §8). Signature checked with PayPal's verify-webhook
 * API before any donation is written. 503 when PayPal or the database is
 * not configured, so PayPal retries instead of us dropping the event.
 */

async function signatureIsValid(request: Request, event: unknown): Promise<boolean> {
  const transmissionId = request.headers.get("paypal-transmission-id");
  const transmissionTime = request.headers.get("paypal-transmission-time");
  const transmissionSig = request.headers.get("paypal-transmission-sig");
  const certUrl = request.headers.get("paypal-cert-url");
  const authAlgo = request.headers.get("paypal-auth-algo");
  if (!transmissionId || !transmissionTime || !transmissionSig || !certUrl || !authAlgo) {
    return false;
  }
  const result = await paypalRequest<{ verification_status?: string }>(
    "/v1/notifications/verify-webhook-signature",
    {
      method: "POST",
      body: JSON.stringify({
        auth_algo: authAlgo,
        cert_url: certUrl,
        transmission_id: transmissionId,
        transmission_sig: transmissionSig,
        transmission_time: transmissionTime,
        webhook_id: getPaypalEnv().PAYPAL_WEBHOOK_ID,
        webhook_event: event,
      }),
    },
  );
  return result.verification_status === "SUCCESS";
}

export async function POST(request: Request) {
  try {
    getPaypalEnv();
  } catch {
    return NextResponse.json({ error: "PayPal not configured" }, { status: 503 });
  }

  let event: PaypalEvent;
  try {
    event = (await request.json()) as PaypalEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!event?.id || !event.event_type) {
    return NextResponse.json({ error: "Missing event id" }, { status: 400 });
  }

  try {
    const valid = await signatureIsValid(request, event);
    if (!valid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
  } catch (error) {
    console.error("[paypal webhook] signature verification failed:", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }

  if (!hasDatabase()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    await handlePaypalEvent(event, createMongooseDonationStore(), (receipt) =>
      sendReceiptEmail(receipt),
    );
  } catch (error) {
    console.error("[paypal webhook] processing failed:", error);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
