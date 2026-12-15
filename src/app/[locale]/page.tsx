import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// Phase 1 placeholder homepage: proves i18n, fonts and design tokens work.
// The real homepage ("Fund a day with Lucky and Begam") is built in Phase 2.
export default function HomePage() {
  const t = useTranslations("HomePage");
  const tNav = useTranslations("Nav");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-8 px-6 py-24">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-forest-700">
        Association Moey
      </p>
      <h1 className="font-serif text-4xl leading-tight text-ink-900 sm:text-5xl sm:leading-tight">
        {t("title")}
      </h1>
      <p className="max-w-xl text-lg leading-relaxed text-ink-700">
        {t("subtitle")}
      </p>
      <div className="flex flex-col gap-4 sm:flex-row">
        {/* The warm accent colour is reserved for donate actions only (spec §4). */}
        <Link
          href="/donate"
          className="inline-flex h-12 items-center justify-center rounded-full bg-donate-600 px-8 font-semibold text-white transition-colors hover:bg-donate-700"
        >
          {t("giveMonthly")}
        </Link>
        <Link
          href="/donate"
          className="inline-flex h-12 items-center justify-center rounded-full border border-ink-900/15 bg-white px-8 font-semibold text-ink-900 transition-colors hover:border-ink-900/30"
        >
          {t("giveOnce")}
        </Link>
      </div>
      <nav aria-label={tNav("donate")} className="sr-only">
        {tNav("elephants")}
      </nav>
    </main>
  );
}
