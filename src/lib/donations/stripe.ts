import Stripe from "stripe";
import { getStripeEnv } from "@/lib/env";

/*
 * Lazily created Stripe client. getStripeEnv() throws when the keys are
 * not configured — callers turn that into an honest "payments not
 * configured" state instead of a crash. The library pins the Stripe API
 * version (see node_modules/stripe/cjs/apiVersion.d.ts).
 */
let client: Stripe | undefined;

export function getStripe(): Stripe {
  if (!client) {
    const { STRIPE_SECRET_KEY } = getStripeEnv();
    client = new Stripe(STRIPE_SECRET_KEY);
  }
  return client;
}
