import { NextResponse } from "next/server";
import { getStripeEnv } from "@/lib/env";
import { getStripe } from "@/lib/donations/stripe";
import { createMongooseDonationStore } from "@/lib/donations/store";
import { handleStripeEvent } from "@/lib/donations/webhook";
import { hasDatabase } from "@/lib/data/queries";
import { sendReceiptEmail } from "@/lib/email/receipt";

/*
 * Stripe webhook endpoint (spec §8).
 * - Signature verified against STRIPE_WEBHOOK_SECRET before anything else.
 * - 503 when Stripe or the database is not configured, so Stripe retries
 *   instead of us pretending the event was processed.
 * - The handler itself is idempotent (WebhookEvent + providerRef uniques).
 */

export async function POST(request: Request) {
  let webhookSecret: string;
  try {
    webhookSecret = getStripeEnv().STRIPE_WEBHOOK_SECRET;
  } catch {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  const payload = await request.text();
  let event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    console.warn("[stripe webhook] signature verification failed:", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (!hasDatabase()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const stripe = getStripe();
    await handleStripeEvent(event, createMongooseDonationStore(), {
      getCustomerEmail: async (customerId) => {
        const customer = await stripe.customers.retrieve(customerId);
        return "email" in customer ? (customer.email ?? null) : null;
      },
      sendReceipt: (receipt) => sendReceiptEmail(receipt),
    });
  } catch (error) {
    console.error("[stripe webhook] processing failed:", error);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
