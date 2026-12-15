import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";

/** Absolute site origin, no trailing slash. Local default keeps builds working. */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_BASE_URL?.trim().replace(/\/$/, "");
  if (raw && /^https?:\/\/[^/\s]+/i.test(raw)) return raw;
  return "http://localhost:3000";
}

function pagePath(path: string): string {
  if (path === "" || path === "/") return "";
  return path.startsWith("/") ? path : `/${path}`;
}

export function pageMetadata(
  locale: string,
  path: string,
  content: { title: string; description: string; index?: boolean },
): Metadata {
  const suffix = pagePath(path);
  const languages: Record<string, string> = {};
  for (const loc of routing.locales) {
    languages[loc] = `${siteUrl()}/${loc}${suffix}`;
  }
  languages["x-default"] = `${siteUrl()}/${routing.defaultLocale}${suffix}`;
  const canonical = `${siteUrl()}/${locale}${suffix}`;
  const ogLocale = locale === "fr" ? "fr_CH" : "en";

  return {
    title: content.title,
    description: content.description,
    alternates: { canonical, languages },
    openGraph: {
      title: content.title,
      description: content.description,
      url: canonical,
      siteName: "Association Moey",
      locale: ogLocale,
      type: "website",
    },
    robots: content.index === false ? { index: false, follow: false } : undefined,
  };
}

export function isLocale(value: string): value is Locale {
  return (routing.locales as readonly string[]).includes(value);
}
