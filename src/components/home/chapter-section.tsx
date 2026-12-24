import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { isBlankCopy, shownCopy } from "@/lib/content/copy";
import { HomeSection } from "./home-section";

export function ChapterSection() {
  const t = useTranslations("Home.chapter");
  const cta = shownCopy(t("cta"));

  return (
    <HomeSection id="chapter-title" className="bg-forest-900 text-white">
      <div className="mx-auto max-w-2xl text-center">
        <h2
          id="chapter-title"
          className="font-serif text-3xl text-balance sm:text-4xl"
        >
          {t("title")}
        </h2>
        {!isBlankCopy(t("text")) && (
          <p className="mt-4 text-pretty leading-relaxed text-sand-50 sm:text-lg">
            {t("text")}
          </p>
        )}
        {cta && (
          <Link
            href="/donate"
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-white px-7 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
          >
            {cta}
          </Link>
        )}
      </div>
    </HomeSection>
  );
}
