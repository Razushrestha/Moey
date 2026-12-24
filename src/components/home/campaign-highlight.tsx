import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { isBlankCopy, shownCopy } from "@/lib/content/copy";
import { HomeSection } from "./home-section";

const CAMPAIGN_VIDEO_ID = "BnSvwg6K04c";
const CAMPAIGN_VIDEO_SRC =
  `https://www.youtube-nocookie.com/embed/${CAMPAIGN_VIDEO_ID}?autoplay=1&mute=1&playsinline=1&rel=0&loop=1&playlist=${CAMPAIGN_VIDEO_ID}`;

export function CampaignHighlight() {
  const t = useTranslations("Home.campaign");
  const cta = shownCopy(t("cta"));
  const detailsCta = shownCopy(t("detailsCta"));

  return (
    <HomeSection id="campaign-title">
      <div className="grid overflow-hidden rounded-2xl bg-forest-900 text-white md:grid-cols-[4fr_1fr]">
        <div className="relative aspect-video min-h-0 bg-black">
          <iframe
            src={CAMPAIGN_VIDEO_SRC}
            title={t("title")}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
        <div className="flex flex-col items-center justify-center px-4 py-8 text-center sm:px-5 md:min-h-0 md:px-4 md:py-6">
          <h2
            id="campaign-title"
            className="font-serif text-2xl text-balance sm:text-3xl md:text-xl lg:text-2xl"
          >
            {t("title")}
          </h2>
          {!isBlankCopy(t("text")) && (
            <p className="mt-4 max-w-md text-pretty leading-relaxed text-sand-50">
              {t("text")}
            </p>
          )}
          {(cta || detailsCta) && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              {cta && (
                <Link
                  href={{ pathname: "/donate", query: { designation: "night-shelter" } }}
                  className="inline-flex min-h-11 items-center rounded-full bg-white px-6 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
                >
                  {cta}
                </Link>
              )}
              {detailsCta && (
                <Link
                  href="/campaigns/night-shelter"
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline underline-offset-4 hover:text-sand-200 focus-visible:outline-white"
                >
                  {detailsCta} <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </HomeSection>
  );
}
