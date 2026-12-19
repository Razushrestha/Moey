/**
 * 301/308 targets for https://association-moey.org (WordPress.com).
 * Paths were taken from /sitemap.xml on 15 December 2026 (74 URLs).
 * Sources have no trailing slash: Next strips that before matching.
 *
 * Pages that already exist at the same path are not listed:
 * `/` (locale negotiation), `/en`, `/en/donate`.
 * French WordPress paths land on the English page.
 * The imported article redirects are generated from the WordPress snapshot.
 */
import archiveRedirects from "./content/wordpress-post-redirects.json";

export type SiteRedirect = {
  source: string;
  destination: string;
};

export const legacyRedirects: SiteRedirect[] = [
  { source: "/fr/faire-un-don", destination: "/en/donate" },
  { source: "/en/become-a-sponsor", destination: "/en/donate" },
  { source: "/fr/devenez-sponsor", destination: "/en/donate" },

  { source: "/en/our-elephant-sanctuary", destination: "/en/visit" },
  { source: "/fr/notre-sanctuaire-pour-elephants", destination: "/en/visit" },
  { source: "/en/our-elephant-sanctuary/volunteer-with-us", destination: "/en/volunteer" },
  { source: "/fr/notre-sanctuaire-pour-elephants/benevolat", destination: "/en/volunteer" },

  { source: "/en/our-actions", destination: "/en/impact" },
  { source: "/en/our-actions/feeding-elephants-in-need", destination: "/en/impact" },
  { source: "/en/our-actions/educate-the-public-about-elephants", destination: "/en/impact" },
  { source: "/en/our-actions/what-we-have-achieved", destination: "/en/impact" },
  { source: "/en/our-actions/animal-communication", destination: "/en/impact" },
  { source: "/en/our-actions/foot-care", destination: "/en/impact" },
  { source: "/en/our-actions/improving-the-daily-lives-of-working-elephants", destination: "/en/impact" },
  { source: "/fr/nos-actions", destination: "/en/impact" },
  { source: "/fr/nos-actions/ce-que-nous-avons-accompli", destination: "/en/impact" },
  { source: "/fr/nos-actions/sensibiliser-le-public-sur-la-situation-des-elephants", destination: "/en/impact" },
  { source: "/fr/nos-actions/soin-des-pieds", destination: "/en/impact" },
  { source: "/fr/nos-actions/ameliorer-le-quotidien-des-elephants-qui-travaillent", destination: "/en/impact" },
  { source: "/fr/nos-actions/nourrir-les-elephants-en-difficulte", destination: "/en/impact" },
  { source: "/fr/nos-actions/communiquer-avec-les-animaux", destination: "/en/impact" },

  { source: "/en/contact-us", destination: "/en/contact" },
  { source: "/fr/nous-contacter", destination: "/en/contact" },
  { source: "/en/contact-us/subscribe", destination: "/en" },
  { source: "/fr/sabonner", destination: "/en" },

  { source: "/en/elephants/begam-kali-en", destination: "/en/elephants/begam-kali" },
  { source: "/en/elephants/lucky-cali", destination: "/en/elephants/lucky-kali" },
  { source: "/begam-kali-fr", destination: "/en/elephants/begam-kali" },
  { source: "/fr/nos-elephants/lucky-cali-fr", destination: "/en/elephants/lucky-kali" },
  { source: "/en/photos", destination: "/en/gallery" },

  { source: "/en/the-organization-in-a-nutshell", destination: "/en/about" },
  { source: "/fr/lassociation-en-bref", destination: "/en/about" },
  { source: "/en/how-it-began", destination: "/en/about" },
  { source: "/fr/a-lorigine", destination: "/en/about" },
  { source: "/en/our-founder", destination: "/en/about" },
  { source: "/fr/notre-fondatrice", destination: "/en/about" },
  { source: "/en/our-work-in-the-media", destination: "/en/about" },
  { source: "/fr/notre-travail-dans-les-medias", destination: "/en/about" },
  { source: "/en/sponsors", destination: "/en/about" },
  { source: "/fr/parrains", destination: "/en/about" },

  { source: "/en/updates", destination: "/en/news" },
  { source: "/fr/mises-a-jour", destination: "/en/news" },

  { source: "/site", destination: "/en" },
  { source: "/recherche-search", destination: "/en" },

  ...archiveRedirects,
];

/** Any other /YYYY/MM/DD/slug from WordPress, including posts published after the crawl. */
export const datedPostFallback = {
  source: "/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug",
  destination: "/en/news",
} as const;

/** Old French site URLs, including bookmarks from the bilingual launch. */
export const frenchSiteRedirects: SiteRedirect[] = [
  { source: "/fr", destination: "/en" },
  { source: "/fr/:path*", destination: "/en/:path*" },
];
