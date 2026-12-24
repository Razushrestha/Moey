import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { routing } from "@/i18n/routing";
import { getCampaigns, getPosts } from "@/lib/data/cached";
import { siteUrl } from "@/lib/seo/metadata";

const STATIC_PATHS = [
  { path: "", priority: 1, changeFrequency: "weekly" as const },
  { path: "/campaigns", priority: 0.7, changeFrequency: "weekly" as const },
  { path: "/news", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/gallery", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/impact", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/volunteer", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/education", priority: 0.6, changeFrequency: "monthly" as const },
  { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/donate", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/cookies", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/legal", priority: 0.3, changeFrequency: "yearly" as const },
];

function sitemapEntry(
  path: string,
  extras: Pick<MetadataRoute.Sitemap[number], "lastModified" | "changeFrequency" | "priority">,
): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {};
  const base = siteUrl();
  for (const locale of routing.locales) {
    languages[locale] = `${base}/${locale}${path}`;
  }
  return {
    url: `${base}/${routing.defaultLocale}${path}`,
    alternates: { languages },
    ...extras,
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", "campaigns");
  const [campaigns, posts] = await Promise.all([
    getCampaigns(),
    getPosts(),
  ]);

  return [
    ...STATIC_PATHS.map(({ path, priority, changeFrequency }) =>
      sitemapEntry(path, { priority, changeFrequency }),
    ),
    ...campaigns.map((campaign) =>
      sitemapEntry(`/campaigns/${campaign.slug}`, { priority: 0.6, changeFrequency: "weekly" }),
    ),
    ...posts.map((post) =>
      sitemapEntry(`/news/${post.slug}`, {
        lastModified: post.publishedAt ? new Date(post.publishedAt) : undefined,
        priority: 0.7,
        changeFrequency: "monthly",
      }),
    ),
  ];
}
