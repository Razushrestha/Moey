import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

/**
 * Homepage hero: both elephants, headline, "Give monthly" / "Give once"
 * (spec §5). Documentary style — photo full width, headline below, so text
 * contrast never depends on an image overlay.
 */
export function Hero() {
  const t = useTranslations("Home.hero");

  return (
    <section aria-labelledby="hero-title" className="pb-14 pt-10 sm:pb-20 sm:pt-14">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 sm:px-6">
        <div className="flex max-w-3xl flex-col gap-6">
          <h1
            id="hero-title"
            className="font-serif text-4xl leading-tight text-ink-900 sm:text-5xl sm:leading-tight"
          >
            {t("title")}
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-ink-700">
            {t("subtitle")}
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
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
      </div>

      {/* TODO(client): hero photo of Lucky and Begam (association's own photo). */}
      <div className="mt-10">
        <PhotoPlaceholder
          label={t("photoCaption")}
          className="aspect-[4/3] w-full border-0 sm:aspect-[21/9]"
        />
      </div>
    </section>
  );
}
