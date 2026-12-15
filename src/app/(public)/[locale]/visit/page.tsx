import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getContactSettings } from "@/lib/data/cached";
import { Section } from "@/components/ui/section";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";
import { EnquiryForm } from "@/components/forms/enquiry-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.visit" });
  return pageMetadata(locale, "/visit", { title: t("title"), description: t("description") });
}

export default async function VisitPage() {
  const settings = await getContactSettings();
  return <VisitView whatsapp={settings.whatsapp} />;
}

function VisitView({ whatsapp }: { whatsapp: string }) {
  const t = useTranslations("VisitPage");

  return (
    <>
      <Section labelledBy="visit-title">
        <div className="grid gap-10 md:grid-cols-2 md:items-start">
          <div className="flex flex-col gap-4">
            <h1
              id="visit-title"
              className="font-serif text-4xl text-ink-900 sm:text-5xl"
            >
              {t("title")}
            </h1>
            <p className="text-lg leading-relaxed text-ink-700">{t("intro")}</p>
            {/* TODO(client): photo of the sanctuary for visitors. */}
            <PhotoPlaceholder
              label={t("photoCaption")}
              className="mt-4 aspect-[4/3] w-full"
            />
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3 rounded-2xl border border-ink-900/10 bg-white p-6">
              <h2 className="font-serif text-xl text-ink-900">
                {t("practical.title")}
              </h2>
              <p className="leading-relaxed text-ink-700">
                {t("practical.location")}
              </p>
              {/* TODO(client): opening times, prices, rules (e.g. no riding,
                  no direct contact), how to get there. */}
              <p className="text-sm italic text-ink-500">
                {t("practical.toBeConfirmed")}
              </p>
            </div>

            {whatsapp && (
              <p>
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center rounded-full border-2 border-forest-700 px-8 font-semibold text-forest-700 transition-colors hover:bg-forest-50"
                >
                  {t("whatsappCta")}
                </a>
              </p>
            )}
          </div>
        </div>
      </Section>

      <Section labelledBy="visit-form-title" className="bg-white pt-0">
        <div className="max-w-2xl">
          <h2 id="visit-form-title" className="font-serif text-2xl text-ink-900">
            {t("formTitle")}
          </h2>
          <p className="mt-2 mb-8 leading-relaxed text-ink-700">
            {t("formIntro")}
          </p>
          <EnquiryForm type="visit" />
        </div>
      </Section>
    </>
  );
}
