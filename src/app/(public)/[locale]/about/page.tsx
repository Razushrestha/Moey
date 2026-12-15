import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui/section";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.about" });
  return pageMetadata(locale, "/about", { title: t("title"), description: t("description") });
}

export default function AboutPage() {
  const t = useTranslations("AboutPage");

  const blocks = ["moey", "mission", "sanctuary"] as const;

  return (
    <>
      <Section labelledBy="about-title">
        <div className="max-w-2xl">
          <h1
            id="about-title"
            className="font-serif text-4xl text-ink-900 sm:text-5xl"
          >
            {t("title")}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-700">
            {t("intro")}
          </p>
        </div>

        {/* TODO(client): photo of Moey and/or the founding team. */}
        <PhotoPlaceholder
          label={t("photoCaption")}
          className="mt-10 aspect-[21/9] w-full"
        />

        <div className="mt-12 flex max-w-3xl flex-col gap-10">
          {blocks.map((block) => (
            <div key={block} className="flex flex-col gap-3">
              <h2 className="font-serif text-2xl text-ink-900">
                {t(`blocks.${block}.title`)}
              </h2>
              <p className="whitespace-pre-line leading-relaxed text-ink-700">
                {t(`blocks.${block}.text`)}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section labelledBy="governance-title" className="bg-white pt-0">
        <div className="max-w-3xl">
          <h2
            id="governance-title"
            className="font-serif text-2xl text-ink-900"
          >
            {t("governance.title")}
          </h2>
          {/* TODO(client): committee/board names, statutes, annual reports. */}
          <p className="mt-4 leading-relaxed text-ink-700">
            {t("governance.text")}
          </p>
          <p className="mt-6">
            <Link
              href="/contact"
              className="font-semibold text-forest-700 underline-offset-4 hover:underline"
            >
              {t("governance.cta")}
              <span aria-hidden="true"> →</span>
            </Link>
          </p>
        </div>
      </Section>
    </>
  );
}
