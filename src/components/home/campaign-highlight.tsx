import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui/section";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";
import { ProgressBar } from "@/components/ui/progress-bar";

/**
 * Active campaign: Begam's night shelter (spec §2).
 * TODO(client): confirm the campaign goal — no figure is shown until then.
 */
export function CampaignHighlight() {
  const t = useTranslations("Home.campaign");
  const locale = useLocale();

  return (
    <Section labelledBy="campaign-title" className="bg-forest-50">
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <div className="flex flex-col gap-4">
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-forest-700">
            {t("kicker")}
          </p>
          <h2
            id="campaign-title"
            className="font-serif text-3xl text-ink-900 sm:text-4xl"
          >
            {t("title")}
          </h2>
          <p className="max-w-xl leading-relaxed text-ink-700">{t("text")}</p>
          <div className="mt-2 max-w-md">
            <ProgressBar
              raisedMinor={0}
              goalMinor={null}
              currency="CHF"
              locale={locale}
              label={t("progressLabel")}
              goalToBeConfirmedLabel={t("goalToBeConfirmed")}
              // raw: ProgressBar fills {raised}/{goal} itself
              raisedOfGoalLabel={t.raw("raisedOfGoal")}
            />
          </div>
          <p className="mt-2">
            <Link
              href={{ pathname: "/donate", query: { designation: "night-shelter" } }}
              className="inline-flex h-12 items-center justify-center rounded-full bg-donate-600 px-8 font-semibold text-white transition-colors hover:bg-donate-700"
            >
              {t("cta")}
            </Link>
          </p>
        </div>
        {/* TODO(client): photo of Begam or the night enclosure site. */}
        <PhotoPlaceholder
          label={t("photoCaption")}
          className="aspect-[4/3] w-full"
        />
      </div>
    </Section>
  );
}
