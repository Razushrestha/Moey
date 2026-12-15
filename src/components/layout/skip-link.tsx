import { useTranslations } from "next-intl";

/** Keyboard-only-visible skip link — first focusable element (WCAG 2.2). */
export function SkipLink() {
  const t = useTranslations("Nav");

  return (
    <a
      href="#content"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand-600 focus:px-5 focus:py-2 focus:font-semibold focus:text-white"
    >
      {t("skipToContent")}
    </a>
  );
}
