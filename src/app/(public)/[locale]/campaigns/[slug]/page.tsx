import Image from "next/image";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useLocale, useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getCampaign, getCampaigns } from "@/lib/data/cached";
import type { CampaignView } from "@/lib/data/types";
import { Section } from "@/components/ui/section";
import { ProgressBar } from "@/components/ui/progress-bar";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList } from "@/lib/seo/json-ld";

export async function generateStaticParams() {
  const campaigns = await getCampaigns();
  return campaigns.map((campaign) => ({ slug: campaign.slug }));
}

/*
 * Blocking route (like news/[slug]): params are read outside <Suspense> on
 * purpose, so unknown slugs return a real 404 status (a streamed <Suspense>
 * boundary would send 200 before notFound() runs). Seeded slugs above stay
 * statically generated; campaigns added later via the Phase 6 admin render
 * on demand without a rebuild.
 */
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const campaign = await getCampaign(slug);
  if (!campaign) return {};
  const title = campaign.title[locale as "fr" | "en"];
  return pageMetadata(locale, `/campaigns/${slug}`, {
    title,
    description: campaign.body[locale as "fr" | "en"].slice(0, 160),
    image: campaign.coverImage || "/logo.png",
  });
}

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const campaign = await getCampaign(slug);
  if (!campaign) {
    notFound();
  }
  return <CampaignDetail campaign={campaign} />;
}

function CampaignDetail({ campaign }: { campaign: CampaignView }) {
  const t = useTranslations("CampaignDetail");
  const locale = useLocale() as "fr" | "en";
  const deadline = campaign.deadline ? new Date(campaign.deadline) : null;

  return (
    <>
      <JsonLd
        data={breadcrumbList(locale, [
          { name: "Home", path: "" },
          { name: "Campaigns", path: "/campaigns" },
          { name: campaign.title[locale], path: `/campaigns/${campaign.slug}` },
        ])}
      />
    <Section labelledBy="campaign-title">
      <div className="w-full max-w-5xl">
        <div>
          <Link
            href="/campaigns"
            className="text-sm font-medium text-ink-500 underline-offset-4 hover:underline"
          >
            <span aria-hidden="true">← </span>
            {t("backLink")}
          </Link>
        </div>

        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.15em] text-forest-700">
          {t(`status.${campaign.status}`)}
        </p>
        <h1
          id="campaign-title"
          className="mt-2 font-serif text-4xl text-ink-900 sm:text-5xl"
        >
          {campaign.title[locale]}
        </h1>

        <div className="relative mt-8 aspect-[21/9] w-full overflow-hidden rounded-3xl">
          <Image
            src="/night-shelter.jpg"
            alt="Begam standing at the night shelter site"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        <p className="mt-8 whitespace-pre-line text-lg leading-relaxed text-ink-700">
          {campaign.body[locale]}
        </p>

        <div className="mt-8 rounded-2xl bg-forest-50 p-6 sm:p-8">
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
          {deadline && (
            <p className="mt-3 text-sm text-ink-700">
              {t("deadlineLabel", {
                date: new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(
                  deadline,
                ),
              })}
            </p>
          )}
          <p className="mt-6">
            <Link
              href={{ pathname: "/donate", query: { designation: campaign.slug } }}
              className="inline-flex h-12 items-center justify-center rounded-full bg-donate-600 px-8 font-semibold text-white transition-colors hover:bg-donate-700"
            >
              {t("donateCta")}
            </Link>
          </p>
        </div>

        <div className="mt-12">
          <h2 className="font-serif text-2xl text-ink-900">{t("updatesTitle")}</h2>
          {/* No updates exist yet and none may be invented. */}
          <p className="mt-4 text-ink-700">{t("updatesEmpty")}</p>
        </div>
      </div>
    </Section>
    </>
  );
}
