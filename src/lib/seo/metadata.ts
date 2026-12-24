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

function absoluteAsset(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageMetadata(
  locale: string,
  path: string,
  content: {
    title: string;
    description: string;
    index?: boolean;
    type?: "website" | "article";
    publishedTime?: string | null;
    image?: string;
  },
): Metadata {
  const suffix = pagePath(path);
  const languages: Record<string, string> = {};
  for (const loc of routing.locales) {
    languages[loc] = `${siteUrl()}/${loc}${suffix}`;
  }
  languages["x-default"] = `${siteUrl()}/${routing.defaultLocale}${suffix}`;
  const canonical = `${siteUrl()}/${locale}${suffix}`;
  const ogLocale = locale === "fr" ? "fr_CH" : "en";
  const image = absoluteAsset(content.image || "/logo.png");
  const index = content.index !== false;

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
      type: content.type ?? "website",
      ...(content.publishedTime ? { publishedTime: content.publishedTime } : {}),
      images: [{ url: image, alt: content.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.description,
      images: [image],
    },
    robots: index
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: false },
  };
}

export function isLocale(value: string): value is Locale {
  return (routing.locales as readonly string[]).includes(value);
}
