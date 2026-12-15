import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

/**
 * Homepage hero: headline and the two give actions beside the photo,
 * not stacked on a full-width band. Text sits on the page background,
 * so contrast never depends on an image overlay (spec §5).
 */
export function Hero() {
  const t = useTranslations("Home.hero");

  return (
    <section aria-labelledby="hero-title" className="py-10 sm:py-16">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 sm:px-6 md:grid-cols-2 md:gap-12">
        <div className="flex flex-col gap-6">
          <h1
            id="hero-title"
            className="font-serif text-4xl leading-tight text-ink-900 sm:text-5xl"
          >
            {t("title")}
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-ink-700">
            {t("subtitle")}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            {/* Warm accent = donate actions only (spec §4). */}
            <Link
              href={{ pathname: "/donate", query: { frequency: "monthly" } }}
              className="inline-flex h-12 items-center justify-center rounded-full bg-donate-600 px-8 font-semibold text-white transition-colors hover:bg-donate-700"
            >
              {t("giveMonthly")}
            </Link>
            <Link
              href={{ pathname: "/donate", query: { frequency: "once" } }}
              className="inline-flex h-12 items-center justify-center rounded-full border border-ink-900/15 bg-white px-8 font-semibold text-ink-900 transition-colors hover:border-ink-900/30"
            >
              {t("giveOnce")}
            </Link>
          </div>
        </div>

        {/* TODO(client): hero photo of Lucky and Begam (association's own photo). */}
        <PhotoPlaceholder
          label={t("photoCaption")}
          className="aspect-[5/4] w-full rounded-3xl border-ink-900/10"
        />
      </div>
    </section>
  );
}
