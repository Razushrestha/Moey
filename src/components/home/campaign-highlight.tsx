import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HomeSection } from "./home-section";

export function CampaignHighlight() {
  const t = useTranslations("Home.campaign");

  return (
    <HomeSection id="campaign-title">
      <div className="grid overflow-hidden rounded-2xl bg-forest-900 text-white md:grid-cols-2">
        <div className="relative aspect-[4/3] min-h-0 md:aspect-auto">
          <Image
            src="/night-shelter.jpg"
            alt="Begam standing near her shelter site"
            fill
            sizes="(min-width: 76rem) 36rem, (min-width: 48rem) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col items-center justify-center px-5 py-8 text-center sm:px-8 md:min-h-96">
          <p className="text-xs font-semibold tracking-widest text-sand-100 uppercase">
            {t("kicker")}
          </p>
          <h2
            id="campaign-title"
            className="mt-3 font-serif text-3xl text-balance sm:text-4xl"
          >
            {t("title")}
          </h2>
          <p className="mt-4 max-w-md text-pretty leading-relaxed text-sand-50">
            {t("text")}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link
              href={{ pathname: "/donate", query: { designation: "night-shelter" } }}
              className="inline-flex min-h-11 items-center rounded-full bg-white px-6 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
            >
              {t("cta")}
            </Link>
            <Link
              href="/campaigns/night-shelter"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline underline-offset-4 hover:text-sand-200 focus-visible:outline-white"
            >
              {t("detailsCta")} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </HomeSection>
  );
}
