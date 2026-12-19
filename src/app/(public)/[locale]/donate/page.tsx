import Image from "next/image";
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
import { DonateForm } from "@/components/forms/donate-form";
import { PhotoPageHero } from "@/components/layout/photo-page-hero";
import { SanctuaryMap } from "@/components/ui/sanctuary-map";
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
      className="h-[36rem] rounded-xl bg-sand-50 motion-safe:animate-pulse"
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
      <PhotoPageHero
        titleId="donate-title"
        kicker={t("kicker")}
        title={t("title")}
        description={t("intro")}
        action={{ href: "#donation-form", label: t("giveCta") }}
        intervalMs={2000}
      />

      <section id="donation-form" aria-labelledby="gift-title" className="scroll-mt-20 bg-sand-50 px-4 py-9 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <DonateHeading id="gift-title" title={t("formTitle")} description={t("formIntro")} />
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)] lg:items-start lg:gap-6">
            <div className="min-w-0 rounded-2xl border border-sand-200 bg-white p-4 sm:p-7 lg:p-8">
              <Suspense fallback={<DonateFormSkeleton />}>
                <DonateForm {...settings} />
              </Suspense>
            </div>
            <div className="grid min-w-0 gap-4">
              <aside aria-labelledby="donation-care-title" className="overflow-hidden rounded-2xl bg-forest-900 text-center text-white">
                <div className="relative aspect-[8/5]">
                  <Image
                    src="/night-shelter.jpg"
                    alt={t("carePhotoAlt")}
                    fill
                    sizes="(min-width: 64rem) 25rem, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="px-5 py-5 sm:px-7 sm:py-6">
                  <h3 id="donation-care-title" className="font-serif text-xl text-balance sm:text-2xl">{t("careTitle")}</h3>
                  <p className="mx-auto mt-2 max-w-sm text-pretty leading-relaxed text-sand-50">{t("monthlyNote")}</p>
                  <a href="#donation-impact" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-sand-50 underline underline-offset-4 focus-visible:outline-white">
                    {t("impactLink")} <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </aside>
              <DonateContact />
            </div>
          </div>
        </div>
      </section>

      <section id="donation-impact" aria-labelledby="major-gifts-title" className="scroll-mt-20 border-t border-sand-200 bg-white px-4 py-9 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <DonateHeading id="major-gifts-title" title={t("majorGiftsTitle")} description={tAmounts("intro")} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {MAJOR_GIFT_DEFAULTS.map((gift) => (
              <li key={gift.key} className="flex flex-col items-center gap-2 rounded-xl border border-sand-200 bg-sand-50 px-3 py-4 text-center sm:px-4 sm:py-5">
                <span className="font-serif text-lg wrap-anywhere text-forest-900 sm:text-2xl">
                  {formatMoney(gift.amountMinor, "USD", locale)}
                </span>
                <span className="text-sm leading-snug text-ink-700">{tAmounts(`items.${gift.key}`)}</span>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-4 max-w-xl text-center text-sm text-ink-500">{tAmounts("footnote")}</p>
        </div>
      </section>

      <section aria-labelledby="other-ways-title" className="border-t border-sand-200 bg-sand-50 px-4 py-9 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <DonateHeading id="other-ways-title" title={t("otherWays.title")} description={t("otherWays.paypal")} />
          <div className={`grid gap-4 md:grid-cols-2 ${bankReady ? "" : "auto-rows-fr"}`}>
            <section aria-labelledby="bank-transfer-title" className="min-w-0 rounded-2xl border border-sand-200 bg-white px-5 py-6 sm:px-7">
              <h3 id="bank-transfer-title" className="text-center font-serif text-xl text-forest-900 sm:text-2xl">{t("otherWays.bankTitle")}</h3>
              {bankReady ? (
                <>
                  <dl className="mt-4 grid gap-2 rounded-xl bg-sand-50 px-4 py-3 wrap-anywhere text-ink-700">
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
                <p className="mx-auto mt-2 max-w-md text-center text-pretty leading-relaxed text-ink-700">
                  {t("otherWays.bankPending")}
                </p>
              )}
            </section>
            <section aria-labelledby="sponsorship-title" className="min-w-0 rounded-2xl border border-sand-200 bg-white px-5 py-6 text-center sm:px-7">
              <h3 id="sponsorship-title" className="font-serif text-xl text-forest-900 sm:text-2xl">{t("sponsorship.title")}</h3>
              <p className="mx-auto mt-2 max-w-md text-pretty leading-relaxed text-ink-700">{t("sponsorship.description")}</p>
              <Link href="/contact" className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-forest-700 px-5 text-sm font-semibold text-forest-700 transition-colors hover:bg-forest-50">
                {t("sponsorship.cta")} <span aria-hidden="true">→</span>
              </Link>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}

function DonateContact() {
  const t = useTranslations("DonatePage.contact");
  return (
    <aside aria-labelledby="donation-contact-title" className="rounded-2xl border border-sand-200 bg-white px-5 pt-5 pb-3 sm:px-6 sm:pt-6">
      <header className="text-center">
        <h3 id="donation-contact-title" className="font-serif text-xl text-forest-900 sm:text-2xl">{t("title")}</h3>
        <p className="mt-1 text-sm text-ink-700">Elephant Peace Sanctuary</p>
      </header>
      <address className="my-4 not-italic">
        <dl className="divide-y divide-sand-200 border-y border-sand-200 text-sm [&>div]:grid [&>div]:grid-cols-[auto_minmax(0,1fr)] [&>div]:gap-3 [&>div]:py-3 [&_dt]:font-semibold [&_dt]:text-ink-900 [&_dd]:text-right [&_dd]:wrap-anywhere [&_dd]:text-ink-700">
          <div>
            <dt>{t("phone")}</dt>
            <dd><a href="tel:+9779803514837" className="text-forest-700 underline-offset-4 hover:underline">980-3514837</a></dd>
          </div>
          <div>
            <dt>{t("email")}</dt>
            <dd><a href="mailto:lena@association-moey.org" className="text-forest-700 underline-offset-4 hover:underline">lena@association-moey.org</a></dd>
          </div>
          <div>
            <dt>{t("location")}</dt>
            <dd>Ratnanagar, Bagmati Province 44200</dd>
          </div>
        </dl>
      </address>
      <SanctuaryMap
        title={t("mapTitle")}
        showLabel={t("showMap")}
        hideLabel={t("hideMap")}
        directionsLabel={t("directions")}
      />
    </aside>
  );
}

function DonateHeading({ id, title, description }: { id: string; title: string; description: string }) {
  return (
    <header className="mx-auto mb-6 max-w-2xl text-center">
      <h2 id={id} className="font-serif text-3xl text-balance text-forest-900 sm:text-4xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-pretty leading-relaxed text-ink-700">{description}</p>
    </header>
  );
}
