import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HeroSlides } from "@/components/home/hero-slides";

export function Hero() {
  const t = useTranslations("Home.hero");

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate grid min-h-[calc(100svh-8.5rem-2px-env(safe-area-inset-bottom))] place-items-center overflow-hidden bg-forest-900 text-center text-white md:min-h-[calc(100svh-4rem-1px)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-black/25 via-black/60 to-forest-900/90"
      />
      <div className="mx-auto w-full max-w-6xl px-5 pt-14 pb-20 sm:px-8 [@media(max-height:34rem)]:pt-5 [@media(max-height:34rem)]:pb-16">
        <p className="text-xs font-semibold tracking-[0.2em] text-sand-50 uppercase sm:text-sm">
          {t("kicker")}
        </p>
        <h1
          id="hero-title"
          className="mx-auto mt-4 max-w-4xl font-serif text-[clamp(2rem,6vw,4.75rem)] leading-[1.08] text-balance"
        >
          {t("titleLine1")} {t("titleLine2")}{" "}
          <span className="mt-2 block text-[0.58em] leading-tight text-sand-50">
            {t("titleLine3")}
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-pretty leading-relaxed text-sand-50 sm:text-lg">
          {t("subtitle")}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={{ pathname: "/donate", query: { frequency: "monthly" } }}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white sm:px-7"
          >
            {t("giveMonthly")}
          </Link>
          <Link
            href={{ pathname: "/donate", query: { frequency: "once" } }}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/65 bg-black/35 px-5 text-sm font-semibold text-white transition-colors hover:bg-black/65 focus-visible:outline-white sm:px-7"
          >
            {t("giveOnce")}
          </Link>
        </div>
      </div>
      <HeroSlides
        intervalMs={6500}
        controls={{ pause: t("pausePhotos"), play: t("playPhotos") }}
      />
    </section>
  );
}
