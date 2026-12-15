/**
 * 301/308 targets for https://association-moey.org (WordPress.com).
 * Paths were taken from /sitemap.xml on 15 December 2026 (74 URLs).
 * Sources have no trailing slash: Next strips that before matching.
 *
 * Pages that already exist at the same path are not listed:
 * `/` (locale negotiation), `/en`, `/en/donate`.
 * A page with no equivalent (photos, sponsors, press, search) goes to the
 * closest public page. Change the destination here if the association
 * wants a different one — see docs/REDIRECTS.md.
 */
export type SiteRedirect = {
  source: string;
  destination: string;
};

export const legacyRedirects: SiteRedirect[] = [
  { source: "/fr/faire-un-don", destination: "/fr/donate" },
  { source: "/en/become-a-sponsor", destination: "/en/donate" },
  { source: "/fr/devenez-sponsor", destination: "/fr/donate" },

  { source: "/en/our-elephant-sanctuary", destination: "/en/visit" },
  { source: "/fr/notre-sanctuaire-pour-elephants", destination: "/fr/visit" },
  { source: "/en/our-elephant-sanctuary/volunteer-with-us", destination: "/en/volunteer" },
  { source: "/fr/notre-sanctuaire-pour-elephants/benevolat", destination: "/fr/volunteer" },

  { source: "/en/our-actions", destination: "/en/impact" },
  { source: "/en/our-actions/feeding-elephants-in-need", destination: "/en/impact" },
  { source: "/en/our-actions/educate-the-public-about-elephants", destination: "/en/impact" },
  { source: "/en/our-actions/what-we-have-achieved", destination: "/en/impact" },
  { source: "/en/our-actions/animal-communication", destination: "/en/impact" },
  { source: "/en/our-actions/foot-care", destination: "/en/impact" },
  { source: "/en/our-actions/improving-the-daily-lives-of-working-elephants", destination: "/en/impact" },
  { source: "/fr/nos-actions", destination: "/fr/impact" },
  { source: "/fr/nos-actions/ce-que-nous-avons-accompli", destination: "/fr/impact" },
  { source: "/fr/nos-actions/sensibiliser-le-public-sur-la-situation-des-elephants", destination: "/fr/impact" },
  { source: "/fr/nos-actions/soin-des-pieds", destination: "/fr/impact" },
  { source: "/fr/nos-actions/ameliorer-le-quotidien-des-elephants-qui-travaillent", destination: "/fr/impact" },
  { source: "/fr/nos-actions/nourrir-les-elephants-en-difficulte", destination: "/fr/impact" },
  { source: "/fr/nos-actions/communiquer-avec-les-animaux", destination: "/fr/impact" },

  { source: "/en/contact-us", destination: "/en/contact" },
  { source: "/fr/nous-contacter", destination: "/fr/contact" },
  { source: "/en/contact-us/subscribe", destination: "/en" },
  { source: "/fr/sabonner", destination: "/fr" },

  { source: "/en/elephants/begam-kali-en", destination: "/en/elephants/begam-kali" },
  { source: "/en/elephants/lucky-cali", destination: "/en/elephants/lucky-kali" },
  { source: "/begam-kali-fr", destination: "/fr/elephants/begam-kali" },
  { source: "/fr/nos-elephants/lucky-cali-fr", destination: "/fr/elephants/lucky-kali" },
  { source: "/en/photos", destination: "/en/elephants" },

  { source: "/en/the-organization-in-a-nutshell", destination: "/en/about" },
  { source: "/fr/lassociation-en-bref", destination: "/fr/about" },
  { source: "/en/how-it-began", destination: "/en/about" },
  { source: "/fr/a-lorigine", destination: "/fr/about" },
  { source: "/en/our-founder", destination: "/en/about" },
  { source: "/fr/notre-fondatrice", destination: "/fr/about" },
  { source: "/en/our-work-in-the-media", destination: "/en/about" },
  { source: "/fr/notre-travail-dans-les-medias", destination: "/fr/about" },
  { source: "/en/sponsors", destination: "/en/about" },
  { source: "/fr/parrains", destination: "/fr/about" },

  { source: "/en/updates", destination: "/en/news" },
  { source: "/fr/mises-a-jour", destination: "/fr/news" },

  { source: "/site", destination: "/fr" },
  { source: "/recherche-search", destination: "/fr" },

  // Dated posts. English slugs go to /en/news; the rest to /fr/news.
  // The articles themselves are not copied until a WordPress export is imported.
  { source: "/2026/06/08/newsletter-june-2026-one-more-free-elephant-in-the-world", destination: "/en/news" },
  { source: "/2025/02/09/newsletter-february-2025-funding-urgently-needed-for-the-sanctuary-and-lucky", destination: "/en/news" },
  { source: "/2022/08/20/update-august-2022", destination: "/en/news" },
  { source: "/2022/01/21/update-on-lucky-january-2022", destination: "/en/news" },
  { source: "/2021/10/17/update-on-lucky-october-2021", destination: "/en/news" },
  { source: "/2021/09/07/update-on-lucky-september-2021", destination: "/en/news" },
  { source: "/2021/01/05/update-on-january-2021", destination: "/en/news" },
  { source: "/2020/09/29/update-on-september-2020", destination: "/en/news" },
  { source: "/2019/08/31/update-on-august-2019", destination: "/en/news" },
  { source: "/2019/04/29/update-on-april-2019", destination: "/en/news" },
  { source: "/2018/08/11/update-on-august-2018", destination: "/en/news" },
  { source: "/2018/01/18/update-on-january-2018", destination: "/en/news" },
  { source: "/2017/09/08/searching-for-sanctuary-in-the-rooftop-of-the-world-2017", destination: "/en/news" },
  { source: "/2016/11/08/seeing-elephant-feet-in-my-sleep-2016", destination: "/en/news" },

  { source: "/2026/06/08/newsletter-juin-2026-une-elephante-libre-de-plus-dans-le-monde", destination: "/fr/news" },
  { source: "/2025/07/06/inondations-imminentes-protegeons-lucky", destination: "/fr/news" },
  { source: "/2025/02/09/newsletter-fevrier-2025-urgence-de-financement-pour-le-sanctuaire-et-lucky", destination: "/fr/news" },
  { source: "/2022/08/20/mise-a-jour-aout-2022", destination: "/fr/news" },
  { source: "/2022/01/17/mise-a-jour-lucky-janvier-2022", destination: "/fr/news" },
  { source: "/2021/10/17/mise-a-jour-lucky-octobre-2021", destination: "/fr/news" },
  { source: "/2021/09/07/mise-a-jour-lucky-septembre-2021", destination: "/fr/news" },
  { source: "/2021/01/05/mise-a-jour-janvier-2021", destination: "/fr/news" },
  { source: "/2020/09/29/mise-a-jour-septembre-2020", destination: "/fr/news" },
  { source: "/2019/08/31/mise-a-jour-aout-2019", destination: "/fr/news" },
  { source: "/2019/04/29/mise-a-jour-avril-2019", destination: "/fr/news" },
  { source: "/2018/08/28/mise-a-jour-aout-2018", destination: "/fr/news" },
  { source: "/2018/01/18/mise-a-jour-janvier-2018", destination: "/fr/news" },
];

/** Any other /YYYY/MM/DD/slug from WordPress, including posts published after the crawl. */
export const datedPostFallback = {
  source: "/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug",
  destination: "/fr/news",
} as const;
