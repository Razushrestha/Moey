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
import { getOfficialImages, getOfficialPage } from "@/lib/content/wordpress";

const sourcePath = "/en/our-elephant-sanctuary/volunteer-with-us";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.volunteer" });
  return pageMetadata(locale, "/volunteer", { title: t("title"), description: t("description") });
}

export default async function VolunteerPage() {
  const settings = await getContactSettings();
  return <VolunteerView whatsapp={settings.whatsapp} />;
}

function VolunteerView({ whatsapp }: { whatsapp: string }) {
  const t = useTranslations("VolunteerPage");
  const [photo] = getOfficialImages(sourcePath);
  const programme = getOfficialPage(sourcePath)?.blocks.flatMap((block) =>
    block.type === "table" ? block.rows.flat(2) : [],
  ).find(({ href }) => href?.endsWith(".pdf"))?.href;

  return (
    <>
      <PageHero
        titleId="volunteer-title"
        title={t("title")}
        description={t("intro")}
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
                {t("conditions.title")}
              </h2>
              <p className="leading-relaxed text-ink-700">
                No prior experience is required. Volunteers should be physically fit, comfortable working in Nepal’s climate, and able to live and work in a small team.
              </p>
              {programme && <a href={programme} className="self-start font-semibold text-forest-700 underline underline-offset-4">Volunteer programme (PDF)</a>}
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

      <Section labelledBy="volunteer-form-title" className="bg-white pt-0">
        <div className="max-w-2xl">
          <h2
            id="volunteer-form-title"
            className="font-serif text-2xl text-ink-900"
          >
            {t("formTitle")}
          </h2>
          <p className="mt-2 mb-8 leading-relaxed text-ink-700">
            {t("formIntro")}
          </p>
          <EnquiryForm type="volunteer" />
        </div>
      </Section>
      <OfficialSections id="volunteer-details" title="Explore the volunteer programme" pages={[sourcePath]} omitImage={photo?.src} />
    </>
  );
}
