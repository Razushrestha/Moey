import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getCampaigns, getElephants, getPosts } from "@/lib/data/cached";
import { siteUrl } from "@/lib/seo/metadata";

const STATIC_PATHS = [
  "",
  "/elephants",
  "/campaigns",
  "/news",
  "/gallery",
  "/about",
  "/impact",
  "/visit",
  "/volunteer",
  "/contact",
  "/donate",
  "/privacy",
  "/cookies",
  "/legal",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [elephants, campaigns, posts] = await Promise.all([
    getElephants(),
    getCampaigns(),
    getPosts(),
  ]);
  const paths = [
    ...STATIC_PATHS,
    ...elephants.map((elephant) => `/elephants/${elephant.slug}`),
    ...campaigns.map((campaign) => `/campaigns/${campaign.slug}`),
    ...posts.map((post) => `/news/${post.slug}`),
  ];
  const base = siteUrl();

  return paths.map((path) => {
    const languages: Record<string, string> = {};
    for (const locale of routing.locales) {
      languages[locale] = `${base}/${locale}${path}`;
    }
    return {
      url: `${base}/${routing.defaultLocale}${path}`,
      alternates: { languages },
    };
  });
}
