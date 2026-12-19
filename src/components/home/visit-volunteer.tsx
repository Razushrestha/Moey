import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HomeSection, HomeSectionHeading } from "./home-section";

export function VisitVolunteer() {
  const t = useTranslations("Home.visit");
  const panels = [
    { key: "visit", href: "/visit" },
    { key: "volunteer", href: "/volunteer" },
  ] as const;

  return (
    <HomeSection id="visit-title">
      <HomeSectionHeading id="visit-title" title={t("title")} />
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {panels.map((panel) => (
          <article
            key={panel.key}
            className="flex flex-col items-center rounded-2xl bg-forest-50 px-5 py-6 text-center sm:px-8 sm:py-8"
          >
            <h3 className="font-serif text-2xl text-forest-900">
              {t(`${panel.key}.title`)}
            </h3>
            <p className="mt-3 mb-4 max-w-md text-pretty leading-relaxed text-ink-700">
              {t(`${panel.key}.text`)}
            </p>
            <Link
              href={panel.href}
              className="mt-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100"
            >
              {t(`${panel.key}.cta`)} <span aria-hidden="true">→</span>
            </Link>
          </article>
        ))}
      </div>
    </HomeSection>
  );
}
