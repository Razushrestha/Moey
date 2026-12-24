import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/money";
import { MAJOR_GIFT_DEFAULTS } from "@/lib/donations/config";
import { isBlankCopy } from "@/lib/content/copy";
import { HomeSection, HomeSectionHeading } from "./home-section";

/**
 * "What your gift makes possible" (spec §5/§6). The figures come from the
 * spec's major-gifts list (from the association's current donate page) and
 * are marked TODO(client) to confirm. Amounts in USD (spec §6).
 * TODO(client): confirm every line, incl. the 33 "feed for a day" figure.
 */

export function AmountsImpact() {
  const t = useTranslations("Home.amounts");
  const locale = useLocale();

  return (
    <HomeSection id="amounts-title" className="bg-sand-50">
      <HomeSectionHeading
        id="amounts-title"
        title={t("title")}
        description={t("intro")}
      />
      <ul className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-sand-200 bg-sand-200 md:grid-cols-4">
        {MAJOR_GIFT_DEFAULTS.map((item) => (
          <li
            key={item.key}
            className="flex flex-col items-center gap-2 bg-white px-3 py-4 text-center sm:px-5 sm:py-5"
          >
            <span className="font-serif text-xl text-forest-900 tabular-nums sm:text-2xl">
              {formatMoney(item.amountMinor, "USD", locale)}
            </span>
            <span className="max-w-52 text-sm leading-snug text-ink-700">
              {t(`items.${item.key}`)}
            </span>
          </li>
        ))}
      </ul>
      {!isBlankCopy(t("footnote")) && (
        <p className="mx-auto mt-4 max-w-xl text-center text-sm text-pretty text-ink-500">
          {t("footnote")}
        </p>
      )}
      {!isBlankCopy(t("cta")) && (
        <p className="mt-5 text-center">
          <Link
            href="/donate"
            className="inline-flex min-h-11 items-center rounded-full bg-donate-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-donate-700"
          >
            {t("cta")}
          </Link>
        </p>
      )}
    </HomeSection>
  );
}
