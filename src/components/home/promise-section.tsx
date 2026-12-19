import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HomeSection, HomeSectionHeading } from "./home-section";

export function PromiseSection() {
  const t = useTranslations("Home.promise");

  return (
    <HomeSection id="promise-title" className="bg-sand-50">
      <HomeSectionHeading id="promise-title" title={t("title")} />
      <div className="mx-auto mt-6 grid max-w-4xl divide-y divide-sand-300 border-y border-sand-300 text-center sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {(["mission", "vision"] as const).map((part) => (
          <div key={part} className="px-3 py-5 sm:px-7">
            <h3 className="font-serif text-xl text-forest-900">{t(`${part}.title`)}</h3>
            <p className="mx-auto mt-2 max-w-sm text-pretty leading-relaxed text-ink-700">
              {t(`${part}.text`)}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center">
        <Link
          href="/about"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-700 underline-offset-4 hover:underline"
        >
          {t("cta")} <span aria-hidden="true">→</span>
        </Link>
      </p>
    </HomeSection>
  );
}
