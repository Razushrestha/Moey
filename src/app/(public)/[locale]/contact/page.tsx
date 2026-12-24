import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getContactSettings } from "@/lib/data/cached";
import type { ContactSettingsView } from "@/lib/data/types";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PhotoPageHero } from "@/components/layout/photo-page-hero";
import { SanctuaryMap } from "@/components/ui/sanctuary-map";
import { PageSeo } from "@/components/seo/page-seo";
import { CONTACT_FAQS } from "@/lib/seo/faqs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.contact" });
  return pageMetadata(locale, "/contact", { title: t("title"), description: t("description") });
}

export default async function ContactPage() {
  const settings = await getContactSettings();
  return <ContactView settings={settings} />;
}

function formatPhone(whatsapp: string) {
  if (whatsapp === "9779803514837") return "980-3514837";
  return whatsapp;
}

function ContactView({ settings }: { settings: ContactSettingsView }) {
  const t = useTranslations("ContactPage");
  const tFooter = useTranslations("Footer");
  const locale = useLocale() as "fr" | "en";
  const email = settings.email || tFooter("email");
  const phone = settings.whatsapp ? formatPhone(settings.whatsapp) : tFooter("phone");
  const phoneHref = settings.whatsapp ? `tel:+${settings.whatsapp}` : "tel:+9779803514837";
  const address = settings.address[locale];

  return (
    <>
      <PageSeo name="Contact" path="/contact" faq={CONTACT_FAQS} />
      <PhotoPageHero
        titleId="contact-title"
        kicker={t("kicker")}
        title={t("title")}
        description={t("intro")}
        action={{ href: "#contact-form", label: t("writeCta") }}
        controls={{ pause: t("pausePhotos"), play: t("playPhotos") }}
      />

      <section
        id="contact-form"
        aria-labelledby="contact-form-title"
        className="scroll-mt-24 bg-sand-50 px-4 py-9 sm:px-8 sm:py-12"
      >
        <div className="mx-auto max-w-5xl">
          <header className="mx-auto mb-6 max-w-2xl text-center sm:mb-8">
            <p className="text-xs font-semibold tracking-[0.18em] text-forest-700 uppercase">
              {t("formKicker")}
            </p>
            <h2
              id="contact-form-title"
              className="mt-2 font-serif text-3xl text-balance text-forest-900 sm:text-4xl"
            >
              {t("formTitle")}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-pretty leading-relaxed text-ink-700">
              {t("formIntro")}
            </p>
          </header>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)] lg:items-start lg:gap-6">
            <div className="min-w-0 rounded-2xl border border-sand-200 bg-white p-4 sm:p-7 lg:p-8">
              <EnquiryForm type="contact" />
            </div>

            <aside
              aria-labelledby="contact-details-title"
              className="rounded-2xl border border-sand-200 bg-white px-5 pt-5 pb-3 sm:px-6 sm:pt-6"
            >
              <header className="text-center">
                <h3
                  id="contact-details-title"
                  className="font-serif text-xl text-forest-900 sm:text-2xl"
                >
                  {t("detailsTitle")}
                </h3>
                <p className="mt-1 text-sm text-ink-700">{t("detailsIntro")}</p>
              </header>

              <address className="my-4 not-italic">
                <dl className="divide-y divide-sand-200 border-y border-sand-200 text-sm [&>div]:grid [&>div]:grid-cols-[auto_minmax(0,1fr)] [&>div]:gap-3 [&>div]:py-3 [&_dt]:font-semibold [&_dt]:text-ink-900 [&_dd]:text-right [&_dd]:wrap-anywhere [&_dd]:text-ink-700">
                  <div>
                    <dt>{t("phoneLabel")}</dt>
                    <dd>
                      <a
                        href={phoneHref}
                        className="text-forest-700 underline-offset-4 hover:underline"
                      >
                        {phone}
                      </a>
                    </dd>
                  </div>
                  {settings.whatsapp && (
                    <div>
                      <dt>{t("whatsappLabel")}</dt>
                      <dd>
                        <a
                          href={`https://wa.me/${settings.whatsapp}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-forest-700 underline-offset-4 hover:underline"
                        >
                          {phone}
                        </a>
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>{t("emailLabel")}</dt>
                    <dd>
                      <a
                        href={`mailto:${email}`}
                        className="text-forest-700 underline-offset-4 hover:underline"
                      >
                        {email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt>{t("locationLabel")}</dt>
                    <dd>{tFooter("location")}</dd>
                  </div>
                  {address && (
                    <div>
                      <dt>{t("addressLabel")}</dt>
                      <dd className="whitespace-pre-line">{address}</dd>
                    </div>
                  )}
                </dl>
              </address>

              <SanctuaryMap
                title={t("mapTitle")}
                showLabel={t("showMap")}
                hideLabel={t("hideMap")}
                directionsLabel={t("directions")}
              />
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
