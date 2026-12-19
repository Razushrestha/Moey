import Image from "next/image";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getContactSettings } from "@/lib/data/cached";
import { Section } from "@/components/ui/section";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PageHero } from "@/components/layout/page-hero";
import { OfficialSections } from "@/components/content/official-content";
import { getOfficialImages } from "@/lib/content/wordpress";

const sourcePath = "/en/our-elephant-sanctuary";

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
  const [photo] = getOfficialImages(sourcePath);

  return (
    <>
      <PageHero
        titleId="visit-title"
        title={t("title")}
        description={t("intro")}
        descriptionClassName="whitespace-pre-line"
      />
      <Section>
        <div className="grid gap-10 md:grid-cols-2 md:items-start">
          {photo && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand-50">
              <Image src={photo.src} alt={photo.alt || t("photoCaption")} fill sizes="(min-width: 48rem) 50vw, 100vw" className="object-cover" />
            </div>
          )}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3 rounded-2xl border border-ink-900/10 bg-white p-6">
              <h2 className="font-serif text-xl text-ink-900">
                {t("practical.title")}
              </h2>
              <p className="leading-relaxed text-ink-700">
                {t("practical.location")}
              </p>
              <p className="leading-relaxed text-ink-700">The sanctuary is about 15 minutes from Sauraha village. Visits are hands-off, so you can observe the elephants without disturbing them.</p>
              <p className="text-sm text-ink-500">Contact the team before travelling to confirm availability and visit details.</p>
              <a href="https://maps.app.goo.gl/fHVQ62HuLanYQ8xE8" className="self-start font-semibold text-forest-700 underline underline-offset-4">Get directions</a>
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
      <OfficialSections id="visit-details" title="More about visiting" pages={[sourcePath]} omitImage={photo?.src} />
    </>
  );
}
