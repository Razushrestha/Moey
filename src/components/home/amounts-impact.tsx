import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui/section";
import { formatMoney } from "@/lib/money";

/**
 * "What your gift makes possible" (spec §5/§6). The figures come from the
 * spec's major-gifts list (from the association's current donate page) and
 * are marked TODO(client) to confirm. Amounts in USD (spec §6).
 * TODO(client): confirm every line, incl. the 33 "feed for a day" figure.
 */
const ITEMS = [
  { amountMinor: 3300, key: "feedDay" },
  { amountMinor: 10000, key: "vet" },
  { amountMinor: 20000, key: "tools" },
  { amountMinor: 50000, key: "supplements" },
  { amountMinor: 100000, key: "monthFood" },
  { amountMinor: 200000, key: "security" },
  { amountMinor: 250000, key: "soilSand" },
  { amountMinor: 1200000, key: "yearFood" },
] as const;

export function AmountsImpact() {
  const t = useTranslations("Home.amounts");
  const locale = useLocale();

  return (
    <Section labelledBy="amounts-title" className="bg-white">
      <div className="max-w-2xl">
        <h2
          id="amounts-title"
          className="font-serif text-3xl text-ink-900 sm:text-4xl"
        >
          {t("title")}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-ink-700">{t("intro")}</p>
      </div>

      <ul className="mt-10 divide-y divide-ink-900/10 border-y border-ink-900/10">
        {ITEMS.map((item) => (
          <li
            key={item.key}
            className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-8"
          >
            <span className="w-32 shrink-0 font-serif text-2xl text-forest-800">
              {formatMoney(item.amountMinor, "USD", locale)}
            </span>
            <span className="leading-relaxed text-ink-700">
              {t(`items.${item.key}`)}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-sm italic text-ink-500">{t("footnote")}</p>

      <p className="mt-8">
        <Link
          href="/donate"
          className="inline-flex h-12 items-center justify-center rounded-full bg-donate-600 px-8 font-semibold text-white transition-colors hover:bg-donate-700"
        >
          {t("cta")}
        </Link>
      </p>
    </Section>
  );
}
