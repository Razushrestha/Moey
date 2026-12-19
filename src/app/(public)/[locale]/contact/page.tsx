import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getContactSettings } from "@/lib/data/cached";
import type { ContactSettingsView } from "@/lib/data/types";
import { Section } from "@/components/ui/section";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PageHero } from "@/components/layout/page-hero";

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

function ContactView({ settings }: { settings: ContactSettingsView }) {
  const t = useTranslations("ContactPage");
  const locale = useLocale() as "fr" | "en";

  const hasDetails = Boolean(
    settings.email || settings.whatsapp || settings.address[locale],
  );

  return (
    <>
      <PageHero titleId="contact-title" title={t("title")} description={t("intro")} />
      <Section>
        <div className="grid gap-12 md:grid-cols-2 md:items-start">
          <div className="flex flex-col gap-4">

            {hasDetails ? (
              <address className="mt-4 flex flex-col gap-3 not-italic">
                {settings.email && (
                  <p>
                    <span className="font-medium text-ink-900">
                      {t("emailLabel")}
                    </span>{" "}
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-forest-700 underline-offset-4 hover:underline"
                    >
                      {settings.email}
                    </a>
                  </p>
                )}
                {settings.whatsapp && (
                  <p>
                    <span className="font-medium text-ink-900">
                      {t("whatsappLabel")}
                    </span>{" "}
                    <a
                      href={`https://wa.me/${settings.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-forest-700 underline-offset-4 hover:underline"
                    >
                      {settings.whatsapp}
                    </a>
                  </p>
                )}
                {settings.address[locale] && (
                  <p>
                    <span className="font-medium text-ink-900">
                      {t("addressLabel")}
                    </span>{" "}
                    <span className="whitespace-pre-line text-ink-700">
                      {settings.address[locale]}
                    </span>
                  </p>
                )}
              </address>
            ) : (
              /* TODO(client): association contact details (email, phone,
                  address). Until provided, an honest placeholder. */
              <p className="mt-4 text-sm italic text-ink-500">
                {t("detailsToBeConfirmed")}
              </p>
            )}
          </div>

          <div>
            <h2 className="mb-6 font-serif text-2xl text-ink-900">
              {t("formTitle")}
            </h2>
            <EnquiryForm type="contact" />
          </div>
        </div>
      </Section>
    </>
  );
}
