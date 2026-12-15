import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // All locales the site is available in.
  locales: ["fr", "en"],
  // French is the association's primary language.
  defaultLocale: "fr",
  // Every URL is locale-prefixed: /fr/... and /en/...
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
