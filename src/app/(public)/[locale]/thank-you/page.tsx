import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getStripe } from "@/lib/donations/stripe";
import { formatMoney, isCurrency } from "@/lib/money";
import { Section } from "@/components/ui/section";

/*
 * Thank-you page after Stripe Checkout. Reads the session server-side to
 * show an honest state: confirmed payment, incomplete payment, or — without
 * a session id — a generic page that does NOT claim a donation happened.
 * searchParams are read per request: blocking route, like the other
 * param-driven pages.
 */
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.thankYou" });
  // A payment confirmation is not content to index.
  return pageMetadata(locale, "/thank-you", {
    title: t("title"),
    description: t("description"),
    index: false,
  });
}

interface SessionSummary {
  paid: boolean;
  amountLabel: string | null;
  frequency: "once" | "monthly";
}

export default async function ThankYouPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ session_id?: string; paypal?: string }>;
}) {
  const { locale } = await params;
  const { session_id: sessionId, paypal } = await searchParams;

  let summary: SessionSummary | null = null;
  if (sessionId && process.env.STRIPE_SECRET_KEY) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      const currency = session.currency?.toUpperCase();
      summary = {
        paid: session.payment_status === "paid",
        amountLabel:
          session.amount_total !== null && currency && isCurrency(currency)
            ? formatMoney(session.amount_total, currency, locale)
            : null,
        frequency: session.mode === "subscription" ? "monthly" : "once",
      };
    } catch {
      // Unknown/expired session id — fall through to the generic state.
      summary = null;
    }
  }

  return (
    <ThankYouView
      summary={summary}
      hadSessionId={Boolean(sessionId)}
      paypal={paypal ?? null}
    />
  );
}

function ThankYouView({
  summary,
  hadSessionId,
  paypal,
}: {
  summary: SessionSummary | null;
  hadSessionId: boolean;
  paypal: string | null;
}) {
  const t = useTranslations("ThankYouPage");

  return (
    <Section labelledBy="thankyou-title">
      <div className="flex w-full max-w-3xl flex-col items-start gap-6">
        {summary?.paid ? (
          <>
            <h1 id="thankyou-title" className="font-serif text-4xl text-ink-900 sm:text-5xl">
              {t("paid.title")}
            </h1>
            <p className="text-lg leading-relaxed text-ink-700">
              {summary.amountLabel
                ? t("paid.bodyAmount", { amount: summary.amountLabel })
                : t("paid.body")}
            </p>
            {summary.frequency === "monthly" && (
              <p className="leading-relaxed text-ink-700">{t("paid.monthlyNote")}</p>
            )}
            <p className="leading-relaxed text-ink-700">{t("paid.emailNote")}</p>
          </>
        ) : paypal === "accepted" ? (
          <>
            <h1 id="thankyou-title" className="font-serif text-4xl text-ink-900 sm:text-5xl">
              {t("paypal.acceptedTitle")}
            </h1>
            <p className="leading-relaxed text-ink-700">{t("paypal.acceptedBody")}</p>
          </>
        ) : paypal === "incomplete" || paypal === "unknown" ? (
          <>
            <h1 id="thankyou-title" className="font-serif text-4xl text-ink-900 sm:text-5xl">
              {t("notPaid.title")}
            </h1>
            <p className="leading-relaxed text-ink-700">{t("paypal.incompleteBody")}</p>
            <p>
              <Link
                href="/donate"
                className="inline-flex h-12 items-center justify-center rounded-full bg-donate-600 px-8 font-semibold text-white transition-colors hover:bg-donate-700"
              >
                {t("notPaid.retry")}
              </Link>
            </p>
          </>
        ) : summary && !summary.paid ? (
          <>
            <h1 id="thankyou-title" className="font-serif text-4xl text-ink-900 sm:text-5xl">
              {t("notPaid.title")}
            </h1>
            <p className="leading-relaxed text-ink-700">{t("notPaid.body")}</p>
            <p>
              <Link
                href="/donate"
                className="inline-flex h-12 items-center justify-center rounded-full bg-donate-600 px-8 font-semibold text-white transition-colors hover:bg-donate-700"
              >
                {t("notPaid.retry")}
              </Link>
            </p>
          </>
        ) : (
          <>
            <h1 id="thankyou-title" className="font-serif text-4xl text-ink-900 sm:text-5xl">
              {t("generic.title")}
            </h1>
            <p className="leading-relaxed text-ink-700">
              {hadSessionId ? t("generic.bodyUnknownSession") : t("generic.body")}
            </p>
          </>
        )}

        <div className="mt-4 flex flex-wrap gap-6">
          <Link
            href="/"
            className="font-semibold text-forest-700 underline-offset-4 hover:underline"
          >
            {t("backHome")}
          </Link>
          <Link
            href="/#elephants-title"
            className="font-semibold text-forest-700 underline-offset-4 hover:underline"
          >
            {t("seeElephants")}
          </Link>
        </div>
      </div>
    </Section>
  );
}
