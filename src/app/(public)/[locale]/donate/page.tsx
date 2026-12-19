import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { Suspense } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getBankDetails, getDonationSettings } from "@/lib/data/cached";
import type { BankDetailsView, DonationSettingsView } from "@/lib/data/types";
import { BankPledgeForm } from "@/components/forms/bank-pledge-form";
import { MAJOR_GIFT_DEFAULTS } from "@/lib/donations/config";
import { formatMoney } from "@/lib/money";
import { Section } from "@/components/ui/section";
import { DonateForm } from "@/components/forms/donate-form";
import { PageHero } from "@/components/layout/page-hero";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.donate" });
  return pageMetadata(locale, "/donate", { title: t("title"), description: t("description") });
}

export default async function DonatePage() {
  const [settings, bank] = await Promise.all([
    getDonationSettings(),
    getBankDetails(),
  ]);
  return <DonateView settings={settings} bank={bank} />;
}

/** Placeholder shown while the client form hydrates (it reads the URL). */
function DonateFormSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="h-[42rem] animate-pulse rounded-2xl bg-sand-100"
    />
  );
}

function DonateView({
  settings,
  bank,
}: {
  settings: DonationSettingsView;
  bank: BankDetailsView;
}) {
  const t = useTranslations("DonatePage");
  const tAmounts = useTranslations("Home.amounts");
  const locale = useLocale() as "fr" | "en";
  const bankReady = Boolean(bank.iban);

  return (
    <>
      <PageHero titleId="donate-title" title={t("title")} description={t("intro")} />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div className="flex flex-col gap-4">
            <p className="leading-relaxed text-ink-700">{t("monthlyNote")}</p>
          </div>
          <Suspense fallback={<DonateFormSkeleton />}>
            <DonateForm {...settings} />
          </Suspense>
        </div>
      </Section>

      <Section labelledBy="major-gifts-title" className="bg-white pt-0">
        <div className="max-w-2xl">
          <h2 id="major-gifts-title" className="font-serif text-2xl text-ink-900">
            {t("majorGiftsTitle")}
          </h2>
          <p className="mt-2 leading-relaxed text-ink-700">
            {tAmounts("intro")}
          </p>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {MAJOR_GIFT_DEFAULTS.map((gift) => (
            <li
              key={gift.key}
              className="flex flex-col gap-2 rounded-2xl border border-ink-900/10 bg-sand-50 px-4 py-5"
            >
              <span className="font-serif text-2xl text-forest-800">
                {formatMoney(gift.amountMinor, "USD", locale)}
              </span>
              <span className="text-sm leading-snug text-ink-700">
                {tAmounts(`items.${gift.key}`)}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm italic text-ink-500">{tAmounts("footnote")}</p>
      </Section>

      <Section labelledBy="other-ways-title" className="pt-0">
        <div className="max-w-2xl">
          <h2 id="other-ways-title" className="font-serif text-2xl text-ink-900">
            {t("otherWays.title")}
          </h2>
          <div className="mt-4 flex flex-col gap-6">
            <p className="leading-relaxed text-ink-700">{t("otherWays.paypal")}</p>
            <div>
              <h3 className="font-semibold text-ink-900">
                {t("otherWays.bankTitle")}
              </h3>
              {bankReady ? (
                <>
                  <dl className="mt-3 grid gap-2 text-ink-700">
                    <div>
                      <dt className="inline font-medium text-ink-900">
                        {t("otherWays.accountHolder")}:{" "}
                      </dt>
                      <dd className="inline">{bank.accountHolder}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-ink-900">IBAN: </dt>
                      <dd className="inline font-mono">{bank.iban}</dd>
                    </div>
                    {bank.bic && (
                      <div>
                        <dt className="inline font-medium text-ink-900">BIC: </dt>
                        <dd className="inline font-mono">{bank.bic}</dd>
                      </div>
                    )}
                    {bank.bankName && (
                      <div>
                        <dt className="inline font-medium text-ink-900">
                          {t("otherWays.bankName")}:{" "}
                        </dt>
                        <dd className="inline">{bank.bankName}</dd>
                      </div>
                    )}
                  </dl>
                  {bank.note[locale] && (
                    <p className="mt-3 leading-relaxed text-ink-700">
                      {bank.note[locale]}
                    </p>
                  )}
                  <BankPledgeForm
                    onceAmounts={settings.onceAmounts}
                    customMinimumMinor={settings.customMinimumMinor}
                  />
                </>
              ) : (
                <p className="mt-2 leading-relaxed text-ink-700">
                  {t("otherWays.bankPending")}
                </p>
              )}
            </div>
          </div>
        </div>
      </Section>
      <Section labelledBy="sponsorship-title" className="bg-white">
        <div className="mx-auto max-w-xl text-center">
          <h2 id="sponsorship-title" className="font-serif text-2xl text-forest-900">Sponsor a project</h2>
          <p className="mt-3 leading-relaxed text-ink-700">
            Association Moey welcomes sponsorship from individuals, companies and organisations. Partnerships help fund practical work for elephants in Asia, from food and shelter to foot care and public education.
          </p>
          <Link href="/contact" className="mt-3 inline-flex min-h-11 items-center font-semibold text-forest-700 underline underline-offset-4">
            Ask about sponsorship
          </Link>
        </div>
      </Section>
    </>
  );
}
