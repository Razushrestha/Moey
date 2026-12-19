import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en"],
  defaultLocale: "en",
  // The only public language is English, still under /en.
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
