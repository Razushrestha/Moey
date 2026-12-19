import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HomeSection, HomeSectionHeading } from "./home-section";

/** Recognition and reporting from the official Association Moey site. */
export function TrustBlock() {
  const t = useTranslations("Home.trust");
  const supporters = ["wap", "kbf"] as const;

  return (
    <HomeSection id="trust-title">
      <HomeSectionHeading id="trust-title" title={t("title")} />
      <ul className="mx-auto mt-6 grid max-w-4xl divide-y divide-sand-200 border-y border-sand-200 text-center sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {supporters.map((key) => (
          <li key={key} className="px-3 py-5 sm:px-7">
            <h3 className="font-serif text-xl text-forest-900">{t(`${key}.title`)}</h3>
            <p className="mx-auto mt-2 max-w-sm text-pretty leading-relaxed text-ink-700">
              {t(`${key}.text`)}
            </p>
          </li>
        ))}
      </ul>

      <p className="mx-auto mt-4 max-w-xl text-center text-sm text-pretty leading-relaxed text-ink-500">
        <Link href="/about#association-resources" className="underline underline-offset-4 hover:text-forest-700">
          {t("moneyNote")}
        </Link>
      </p>
    </HomeSection>
  );
}
