import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HomeSection } from "./home-section";

export function ChapterSection() {
  const t = useTranslations("Home.chapter");

  return (
    <HomeSection id="chapter-title" className="bg-forest-900 text-white">
      <div className="mx-auto max-w-2xl text-center">
        <h2
          id="chapter-title"
          className="font-serif text-3xl text-balance sm:text-4xl"
        >
          {t("title")}
        </h2>
        <p className="mt-4 text-pretty leading-relaxed text-sand-50 sm:text-lg">
          {t("text")}
        </p>
        <Link
          href="/donate"
          className="mt-5 inline-flex min-h-11 items-center rounded-full bg-white px-7 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
        >
          {t("cta")}
        </Link>
      </div>
    </HomeSection>
  );
}
