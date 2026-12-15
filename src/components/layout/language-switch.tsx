"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const LOCALE_LABELS: Record<Locale, string> = {
  fr: "Français",
  en: "English",
};

/** Switches locale while keeping the current page. */
export function LanguageSwitch() {
  const currentLocale = useLocale();
  const pathname = usePathname();

  return (
    <span className="flex items-center gap-2 text-sm">
      {routing.locales.map((locale, index) => (
        <span key={locale} className="flex items-center gap-2">
          {index > 0 && (
            <span aria-hidden="true" className="text-ink-500">
              /
            </span>
          )}
          {locale === currentLocale ? (
            <span aria-current="true" className="font-semibold text-ink-900">
              {LOCALE_LABELS[locale]}
            </span>
          ) : (
            <Link
              href={pathname}
              locale={locale}
              hrefLang={locale}
              className="text-ink-700 underline-offset-4 hover:underline"
            >
              {LOCALE_LABELS[locale]}
            </Link>
          )}
        </span>
      ))}
    </span>
  );
}
