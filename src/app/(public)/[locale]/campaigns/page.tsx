import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCampaigns } from "@/lib/data/cached";
import type { CampaignView } from "@/lib/data/types";
import { Section } from "@/components/ui/section";
import { ProgressBar } from "@/components/ui/progress-bar";
import { PageHero } from "@/components/layout/page-hero";
import { PageSeo } from "@/components/seo/page-seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.campaigns" });
  return pageMetadata(locale, "/campaigns", { title: t("title"), description: t("description") });
}

export default async function CampaignsPage() {
  const campaigns = await getCampaigns();
  return <CampaignsView campaigns={campaigns} />;
}

function CampaignsView({ campaigns }: { campaigns: CampaignView[] }) {
  const t = useTranslations("CampaignsPage");
  const locale = useLocale() as "fr" | "en";

  return (
    <>
      <PageSeo name="Campaigns" path="/campaigns" />
      <PageHero
        titleId="campaigns-title"
        title={t("title")}
        description={t("intro")}
      />
      <Section>

        {campaigns.length === 0 ? (
          <p className="mx-auto mt-4 text-center text-ink-700">{t("empty")}</p>
        ) : (
          <ul className="flex flex-col gap-8">
            {campaigns.map((campaign) => (
              <li
                key={campaign.slug}
                className="rounded-2xl border border-ink-900/10 bg-white p-8"
              >
                <div className="flex flex-col gap-4">
                  <p className="text-sm font-semibold uppercase tracking-[0.15em] text-forest-700">
                    {t(`status.${campaign.status}`)}
                  </p>
                  <h2 className="font-serif text-2xl text-ink-900">
                    <Link
                      href={`/campaigns/${campaign.slug}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {campaign.title[locale]}
                    </Link>
                  </h2>
                  <p className="max-w-2xl leading-relaxed text-ink-700">
                    {campaign.body[locale]}
                  </p>
                  <div className="max-w-md">
                    <ProgressBar
                      raisedMinor={campaign.raisedMinor + campaign.offlineRaisedMinor}
                      goalMinor={campaign.goalMinor || null}
                      currency={campaign.currency}
                      locale={locale}
                      label={t("progressLabel")}
                      goalToBeConfirmedLabel={t("goalToBeConfirmed")}
                      // raw: ProgressBar fills {raised}/{goal} itself
                      raisedOfGoalLabel={t.raw("raisedOfGoal")}
                    />
                  </div>
                  <p className="mt-2 flex flex-wrap gap-4">
                    <Link
                      href={`/campaigns/${campaign.slug}`}
                      className="font-semibold text-forest-700 underline-offset-4 hover:underline"
                    >
                      {t("viewCampaign")}
                      <span aria-hidden="true"> →</span>
                    </Link>
                    <Link
                      href={{
                        pathname: "/donate",
                        query: { designation: campaign.slug },
                      }}
                      className="font-semibold text-donate-700 underline-offset-4 hover:underline"
                    >
                      {t("donate")}
                      <span aria-hidden="true"> →</span>
                    </Link>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
