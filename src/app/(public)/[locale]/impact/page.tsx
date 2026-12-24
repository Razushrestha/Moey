import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Section } from "@/components/ui/section";
import { AmountsImpact } from "@/components/home/amounts-impact";
import { CampaignHighlight } from "@/components/home/campaign-highlight";
import { PageHero } from "@/components/layout/page-hero";
import { OfficialSections } from "@/components/content/official-content";
import { PageSeo } from "@/components/seo/page-seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.impact" });
  return pageMetadata(locale, "/impact", { title: t("title"), description: t("description") });
}

export default function ImpactPage() {
  const t = useTranslations("ImpactPage");

  const actions = ["food", "footCare", "mahoutTraining", "shelter", "mahoutLiving"] as const;

  return (
    <>
      <PageSeo name="Our impact" path="/impact" />
      <PageHero titleId="impact-title" title={t("title")} description={t("intro")} />
      <Section>

        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map((action) => (
            <li
              key={action}
              className="flex flex-col gap-3 rounded-2xl border border-ink-900/10 bg-white p-6"
            >
              <h2 className="font-serif text-xl text-ink-900">
                {t(`actions.${action}.title`)}
              </h2>
              <p className="leading-relaxed text-ink-700">
                {t(`actions.${action}.text`)}
              </p>
            </li>
          ))}
        </ul>

        <p className="mx-auto mt-8 max-w-2xl text-center leading-relaxed text-ink-700">
          The association reports refurbishing shelters for more than 30 elephants and installing running water for 21 of them.
        </p>
      </Section>

      <AmountsImpact />
      <CampaignHighlight />
      <OfficialSections
        id="impact-projects"
        title="Explore our projects"
        pages={[
          "/en/our-actions",
          "/en/our-actions/what-we-have-achieved",
          "/en/our-actions/improving-the-daily-lives-of-working-elephants",
          "/en/our-actions/foot-care",
          "/en/our-actions/feeding-elephants-in-need",
          "/en/our-actions/educate-the-public-about-elephants",
          "/en/our-actions/animal-communication",
        ]}
      />
    </>
  );
}
