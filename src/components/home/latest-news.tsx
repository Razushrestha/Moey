import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui/section";

/**
 * Latest news (spec §5). No posts exist yet and none may be invented —
 * honest empty state until real news is published (Phase 3+).
 */
export function LatestNews() {
  const t = useTranslations("Home.news");

  return (
    <Section labelledBy="news-title" className="bg-white">
      <div className="flex flex-col gap-4">
        <h2
          id="news-title"
          className="font-serif text-3xl text-ink-900 sm:text-4xl"
        >
          {t("title")}
        </h2>
        <p className="max-w-xl leading-relaxed text-ink-700">{t("empty")}</p>
        <p>
          <Link
            href="/news"
            className="font-semibold text-forest-700 underline-offset-4 hover:underline"
          >
            {t("allNews")}
            <span aria-hidden="true"> →</span>
          </Link>
        </p>
      </div>
    </Section>
  );
}
