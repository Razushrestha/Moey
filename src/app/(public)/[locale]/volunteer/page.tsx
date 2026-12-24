import Image from "next/image";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getContactSettings } from "@/lib/data/cached";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PhotoPageHero } from "@/components/layout/photo-page-hero";
import { VideoFacade } from "@/components/ui/video-facade";
import { getOfficialPage } from "@/lib/content/wordpress";
import { PageSeo } from "@/components/seo/page-seo";

const sourcePath = "/en/our-elephant-sanctuary/volunteer-with-us";
const programmePhotos = [
  "/wordpress/img-9418-f27623133e.webp",
  "/wordpress/img-8090-1-8e1db5b380.webp",
  "/wordpress/img-6315-1-1024x597-1-a6f86552bb.webp",
] as const;
const videoUrl = "https://www.youtube.com/watch?v=Pss4iaQjBSk";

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
  const programme = getOfficialPage(sourcePath)?.blocks.flatMap((block) =>
    block.type === "table" ? block.rows.flat(2) : [],
  ).find(({ href }) => href?.endsWith(".pdf"))?.href;
  const benefitParagraphs = t.raw("benefits.paragraphs") as string[];
  const requirementItems = t.raw("requirements.items") as string[];
  const activityItems = t.raw("activities.items") as string[];
  const roleItems = t.raw("role.items") as { title: string; text: string }[];
  const practicalItems = t.raw("practical.items") as { title: string; text: string }[];
  const photoCaptions = t.raw("photos.captions") as string[];

  return (
    <>
      <PageSeo name="Volunteer" path="/volunteer" />
      <PhotoPageHero
        titleId="volunteer-title"
        kicker={t("kicker")}
        title={t("title")}
        description={t("intro")}
        action={{ href: "#volunteer-programme", label: t("programmeCta") }}
        controls={{ pause: t("pausePhotos"), play: t("playPhotos") }}
      />

      <section id="volunteer-programme" aria-labelledby="volunteer-benefits-title" className="scroll-mt-24 bg-sand-50 px-4 py-9 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="volunteer-benefits-title" className="font-serif text-3xl text-balance text-forest-900 sm:text-4xl">{t("benefits.title")}</h2>
          <div className="mt-5 space-y-4 text-pretty leading-relaxed text-ink-700">
            {benefitParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-3xl">
          <VideoFacade
            url={videoUrl}
            title={t("videoTitle")}
            playLabel={t("videoPlay")}
            placeholderLabel={t("videoPlaceholder")}
          />
        </div>
      </section>

      <section aria-labelledby="volunteer-requirements-title" className="border-t border-sand-200 bg-white px-4 py-9 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-3xl">
          <h2 id="volunteer-requirements-title" className="text-center font-serif text-3xl text-balance text-forest-900 sm:text-4xl">{t("requirements.title")}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-pretty leading-relaxed text-ink-700">{t("requirements.intro")}</p>
          <ul className="mt-6 space-y-3">
            {requirementItems.map((item) => (
              <li key={item} className="rounded-xl border border-sand-200 bg-sand-50 px-4 py-3 text-pretty leading-relaxed text-ink-700">{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="volunteer-activities-title" className="border-t border-sand-200 bg-sand-50 px-4 py-9 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-3xl">
          <h2 id="volunteer-activities-title" className="text-center font-serif text-3xl text-balance text-forest-900 sm:text-4xl">{t("activities.title")}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-pretty leading-relaxed text-ink-700">{t("activities.intro")}</p>
          <ul className="mt-6 list-disc space-y-3 pl-6 text-pretty leading-relaxed text-ink-700">
            {activityItems.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section aria-labelledby="volunteer-role-title" className="border-t border-sand-200 bg-white px-4 py-9 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <header className="mx-auto max-w-2xl text-center">
            <h2 id="volunteer-role-title" className="font-serif text-3xl text-balance text-forest-900 sm:text-4xl">{t("role.title")}</h2>
            <p className="mt-4 text-pretty leading-relaxed text-ink-700">{t("role.intro")}</p>
          </header>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {roleItems.map((item) => (
              <li key={item.title} className="rounded-2xl border border-sand-200 bg-sand-50 px-5 py-6 text-center">
                <h3 className="font-serif text-xl text-forest-900">{item.title}</h3>
                <p className="mt-3 text-pretty leading-relaxed text-ink-700">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="volunteer-practical-title" className="border-t border-sand-200 bg-sand-50 px-4 py-9 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <h2 id="volunteer-practical-title" className="text-center font-serif text-3xl text-balance text-forest-900 sm:text-4xl">{t("practical.title")}</h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {practicalItems.map((item) => (
              <li key={item.title} className="rounded-2xl border border-sand-200 bg-white px-5 py-6 text-center">
                <h3 className="font-serif text-xl text-forest-900">{item.title}</h3>
                <p className="mt-3 text-pretty leading-relaxed text-ink-700">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="volunteer-photos-title" className="border-t border-sand-200 bg-white px-4 py-9 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <h2 id="volunteer-photos-title" className="text-center font-serif text-3xl text-balance text-forest-900 sm:text-4xl">{t("photos.title")}</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            {programmePhotos.map((src, index) => (
              <li key={src}>
                <figure className="overflow-hidden rounded-2xl border border-sand-200 bg-sand-50">
                  <div className="relative aspect-[4/3]">
                    <Image src={src} alt={photoCaptions[index] ?? ""} fill sizes="(min-width: 40rem) 20rem, 100vw" className="object-cover" />
                  </div>
                  <figcaption className="px-3 py-3 text-center text-sm text-ink-700">{photoCaptions[index]}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="volunteer-apply" aria-labelledby="volunteer-form-title" className="scroll-mt-24 border-t border-sand-200 bg-sand-50 px-4 py-9 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <header className="mx-auto mb-6 max-w-2xl text-center">
            <h2 id="volunteer-form-title" className="font-serif text-3xl text-balance text-forest-900 sm:text-4xl">{t("formTitle")}</h2>
            <p className="mx-auto mt-3 max-w-xl text-pretty leading-relaxed text-ink-700">{t("formIntro")}</p>
          </header>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)] lg:items-start">
            <div className="min-w-0 rounded-2xl border border-sand-200 bg-white p-4 sm:p-7">
              <EnquiryForm type="volunteer" />
            </div>
            <aside aria-labelledby="volunteer-documents-title" className="rounded-2xl border border-sand-200 bg-white px-5 py-6 text-center sm:px-6">
              <h3 id="volunteer-documents-title" className="font-serif text-xl text-forest-900 sm:text-2xl">{t("documents.title")}</h3>
              <p className="mt-3 text-pretty leading-relaxed text-ink-700">{t("documents.intro")}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">{t("applyNote")}</p>
              <div className="mt-5 flex flex-col items-center gap-3">
                {programme && (
                  <a href={programme} className="inline-flex min-h-11 items-center justify-center rounded-full bg-forest-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-forest-800">
                    {t("documents.pdf")}
                  </a>
                )}
                <a href="mailto:lena@association-moey.org" className="inline-flex min-h-11 items-center justify-center rounded-full border border-forest-700 px-5 text-sm font-semibold text-forest-700 transition-colors hover:bg-forest-50">
                  {t("emailCta")}
                </a>
                {whatsapp && (
                  <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-full border border-forest-700 px-5 text-sm font-semibold text-forest-700 transition-colors hover:bg-forest-50">
                    {t("whatsappCta")}
                  </a>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
