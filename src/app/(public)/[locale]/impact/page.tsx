import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Section } from "@/components/ui/section";
import { AmountsImpact } from "@/components/home/amounts-impact";
import { CampaignHighlight } from "@/components/home/campaign-highlight";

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

  const actions = ["footCare", "noContact", "mahoutTraining", "food", "shelter"] as const;

  return (
    <>
      <Section labelledBy="impact-title">
        <div className="max-w-2xl">
          <h1
            id="impact-title"
            className="font-serif text-4xl text-ink-900 sm:text-5xl"
          >
            {t("title")}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-700">
            {t("intro")}
          </p>
        </div>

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

        {/* TODO(client): publish the association's figures (annual reports,
            number of elephants helped, etc.). No figures may be invented. */}
        <p className="mt-8 max-w-2xl text-sm italic text-ink-500">
          {t("figuresNote")}
        </p>
      </Section>

      <AmountsImpact />
      <CampaignHighlight />
    </>
  );
}
