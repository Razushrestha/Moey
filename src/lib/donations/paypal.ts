import { getPaypalEnv, type PaypalEnv } from "@/lib/env";

/*
 * PayPal REST client (Orders v2 + Subscriptions). No browser SDK: the donor
 * is redirected to PayPal's own approval page, the same way Stripe Checkout
 * keeps card data off this server.
 */

const API_BASE: Record<PaypalEnv["PAYPAL_ENV"], string> = {
  sandbox: "https://api-m.sandbox.paypal.com",
  live: "https://api-m.paypal.com",
};

let tokenCache: { token: string; expiresAt: number } | undefined;
let catalogProductId: string | undefined;

export function resetPaypalClientForTests(): void {
  tokenCache = undefined;
  catalogProductId = undefined;
}

async function accessToken(): Promise<{ token: string; base: string }> {
  const env = getPaypalEnv();
  const base = API_BASE[env.PAYPAL_ENV];
  if (tokenCache && tokenCache.expiresAt > Date.now() + 30_000) {
    return { token: tokenCache.token, base };
  }
  const credentials = Buffer.from(
    `${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_CLIENT_SECRET}`,
  ).toString("base64");
  const response = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!response.ok) {
    throw new Error(`PayPal authentication failed (${response.status})`);
  }
  const json = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!json.access_token) {
    throw new Error("PayPal authentication returned no access token");
  }
  tokenCache = {
    token: json.access_token,
    expiresAt: Date.now() + (json.expires_in ?? 300) * 1000,
  };
  return { token: json.access_token, base };
}

export async function paypalRequest<T>(
  path: string,
  init?: { method?: string; body?: string },
): Promise<T> {
  const { token, base } = await accessToken();
  const response = await fetch(`${base}${path}`, {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: init?.body,
  });
  const text = await response.text();
  const data = text ? (JSON.parse(text) as unknown) : {};
  if (!response.ok) {
    const issue =
      typeof data === "object" &&
      data !== null &&
      "details" in data &&
      Array.isArray((data as { details?: { issue?: string }[] }).details)
        ? (data as { details: { issue?: string }[] }).details[0]?.issue
        : undefined;
    const error = new Error(
      `PayPal ${path} failed (${response.status}${issue ? ` ${issue}` : ""})`,
    );
    (error as Error & { issue?: string }).issue = issue;
    throw error;
  }
  return data as T;
}

interface PaypalLink {
  rel: string;
  href: string;
}

export function approvalUrl(links: PaypalLink[] | undefined): string | null {
  const link = links?.find((item) => item.rel === "payer-action" || item.rel === "approve");
  return link?.href ?? null;
}

/** One catalog product reused for every monthly plan created by this process. */
export async function getCatalogProductId(): Promise<string> {
  if (catalogProductId) return catalogProductId;
  const product = await paypalRequest<{ id: string }>("/v1/catalogs/products", {
    method: "POST",
    body: JSON.stringify({
      name: "Association Moey monthly donation",
      type: "SERVICE",
      category: "CHARITY",
    }),
  });
  catalogProductId = product.id;
  return product.id;
}

export type CaptureResult = "completed" | "already" | "failed";

/** Captures an approved one-off order. Already-captured is success (refresh). */
export async function capturePaypalOrder(orderId: string): Promise<CaptureResult> {
  if (!/^[\w-]+$/.test(orderId)) return "failed";
  try {
    const order = await paypalRequest<{ status?: string }>(
      `/v2/checkout/orders/${orderId}/capture`,
      { method: "POST", body: "{}" },
    );
    return order.status === "COMPLETED" ? "completed" : "failed";
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "issue" in error &&
      (error as { issue?: string }).issue === "ORDER_ALREADY_CAPTURED"
    ) {
      return "already";
    }
    console.error("[paypal] order capture failed:", error);
    return "failed";
  }
}
