import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HomeSection, HomeSectionHeading } from "./home-section";

function evenCopy(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function PromiseSection() {
  const t = useTranslations("Home.promise");

  return (
    <HomeSection id="promise-title" className="bg-sand-50">
      <HomeSectionHeading id="promise-title" title={t("title")} />
      <div className="mx-auto mt-6 grid max-w-5xl border-y border-sand-300 sm:grid-cols-2 sm:grid-rows-[auto_1fr]">
        {(["mission", "vision"] as const).map((part) => (
          <div
            key={part}
            className="grid grid-rows-[auto_1fr] border-sand-300 px-4 py-6 text-center not-last:border-b sm:row-span-2 sm:grid-rows-subgrid sm:px-8 sm:py-7 sm:not-last:border-r sm:not-last:border-b-0"
          >
            <h3 className="font-serif text-xl text-forest-900">{t(`${part}.title`)}</h3>
            <p className="mx-auto mt-3 w-full max-w-[24rem] text-pretty text-base leading-7 text-ink-700 sm:max-w-none">
              {evenCopy(t(`${part}.text`))}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center">
        <Link
          href="/contact"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-700 underline-offset-4 hover:underline"
        >
          {t("cta")} <span aria-hidden="true">→</span>
        </Link>
      </p>
    </HomeSection>
  );
}
