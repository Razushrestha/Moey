import { Resend } from "resend";
import { formatMoney, type Currency } from "@/lib/money";
import fr from "../../../messages/fr.json";
import en from "../../../messages/en.json";
import type { ReceiptRequest } from "@/lib/donations/webhook";

/*
 * Donation receipt email (spec §8). Sent from the Stripe webhook after a
 * verified payment — never from the thank-you redirect.
 *
 * TODO(client): the association must supply the exact receipt wording and
 * any tax-deductibility statement. Until then the email confirms the
 * payment ONLY and makes no tax claim (spec §13: never invent).
 */

const strings = { fr, en } as const;

type ReceiptStrings = (typeof strings)["fr"]["ReceiptEmail"];
type DesignationStrings = Record<string, string>;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildReceiptEmail(input: ReceiptRequest): {
  subject: string;
  text: string;
  html: string;
} {
  const t: ReceiptStrings = strings[input.locale].ReceiptEmail;
  const designations = strings[input.locale].DonateForm
    .designations as DesignationStrings;

  const amount = formatMoney(input.amountMinor, input.currency as Currency, input.locale);
  const frequency =
    input.frequency === "monthly" ? t.frequencyMonthly : t.frequencyOnce;
  const designation = designations[input.designation] ?? input.designation;
  const greeting = input.name ? t.greetingNamed.replace("{name}", input.name) : t.greeting;

  const lines = [
    greeting,
    "",
    t.confirmation
      .replace("{amount}", amount)
      .replace("{frequency}", frequency)
      .replace("{designation}", designation),
    "",
    t.closing,
    t.signature,
  ];
  const text = lines.join("\n");

  const html = `<!doctype html>
<html lang="${input.locale}">
  <body style="font-family:system-ui,sans-serif;line-height:1.6;color:#1c1917;max-width:34rem;margin:0 auto;padding:2rem 1rem">
    <p>${escapeHtml(greeting)}</p>
    <p>${escapeHtml(
      t.confirmation
        .replace("{amount}", amount)
        .replace("{frequency}", frequency)
        .replace("{designation}", designation),
    )}</p>
    <p>${escapeHtml(t.closing)}</p>
    <p>${escapeHtml(t.signature)}</p>
  </body>
</html>`;

  return { subject: t.subject, text, html };
}

let resendClient: Resend | undefined;

/**
 * Sends the receipt if Resend is configured; otherwise logs and resolves
 * (the webhook must still ack Stripe — a missing email provider must not
 * cause redeliveries). Send failures are logged, not thrown, for the same
 * reason: the donation IS recorded and Stripe would only redeliver.
 */
export async function sendReceiptEmail(input: ReceiptRequest): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.warn("[receipt] RESEND_API_KEY/EMAIL_FROM not configured — receipt email skipped.");
    return;
  }
  resendClient ??= new Resend(apiKey);
  const { subject, text, html } = buildReceiptEmail(input);
  const { error } = await resendClient.emails.send({
    from,
    to: input.to,
    subject,
    text,
    html,
  });
  if (error) {
    console.error("[receipt] failed to send receipt email:", error);
  }
}
