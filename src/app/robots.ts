import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo/metadata";

const disallow = ["/admin", "/api/", "/en/thank-you"];
const allow = ["/"];
const crawlers = [
  "*",
  "Googlebot",
  "Bingbot",
  "Applebot",
  "GPTBot",
  "ChatGPT-User",
  "Google-Extended",
  "PerplexityBot",
  "ClaudeBot",
  "anthropic-ai",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: crawlers.map((userAgent) => ({
      userAgent,
      allow,
      disallow,
    })),
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
