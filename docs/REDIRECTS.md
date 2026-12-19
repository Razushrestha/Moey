# Redirects from association-moey.org

Crawled from <https://association-moey.org/sitemap.xml> on 15 December 2026
(74 URLs, WordPress.com). The live list is `src/lib/redirects.ts`. Next.js
sends each one as a permanent redirect (308). Trailing slashes are removed
by Next before this list is matched, so sources are written without one.

These old paths already match the new site and are not redirected:

| Old URL | New URL |
| --- | --- |
| `/` | `/en` |
| `/fr` | `/en` |
| `/fr/...` | the same path under `/en` |
| `/en/` | `/en` |
| `/en/donate/` | `/en/donate` |

## Pages

| Old path | New path | Why |
| --- | --- | --- |
| `/fr/faire-un-don` | `/en/donate` | Donate |
| `/en/become-a-sponsor`, `/fr/devenez-sponsor` | `/en/donate` | Sponsorship information and enquiry |
| `/en/our-elephant-sanctuary` | `/en/visit` | Sanctuary information and booking |
| `/fr/notre-sanctuaire-pour-elephants` | `/en/visit` | Same |
| `/en/our-elephant-sanctuary/volunteer-with-us` | `/en/volunteer` | Volunteer |
| `/fr/notre-sanctuaire-pour-elephants/benevolat` | `/en/volunteer` | Volunteer |
| `/en/our-actions` and each child page | `/en/impact` | One impact page |
| `/fr/nos-actions` and each child page | `/en/impact` | One impact page |
| `/en/contact-us` | `/en/contact` | Contact |
| `/fr/nous-contacter` | `/en/contact` | Contact |
| `/en/contact-us/subscribe`, `/fr/sabonner` | `/en` | Newsletter form is on the homepage |
| `/en/elephants/begam-kali-en` | `/en/elephants/begam-kali` | Current slug |
| `/en/elephants/lucky-cali` | `/en/elephants/lucky-kali` | The live URL spells Cali; the elephant is Kali |
| `/begam-kali-fr` | `/en/elephants/begam-kali` | Current slug |
| `/fr/nos-elephants/lucky-cali-fr` | `/en/elephants/lucky-kali` | Same spelling note |
| `/en/photos` | `/en/gallery` | Original WordPress photo gallery |
| `/en/the-organization-in-a-nutshell`, `/fr/lassociation-en-bref` | `/en/about` | About |
| `/en/how-it-began`, `/fr/a-lorigine` | `/en/about` | About |
| `/en/our-founder`, `/fr/notre-fondatrice` | `/en/about` | About |
| `/en/our-work-in-the-media`, `/fr/notre-travail-dans-les-medias` | `/en/about` | Press coverage |
| `/en/sponsors`, `/fr/parrains` | `/en/about` | Sponsors and recognition |
| `/en/updates`, `/fr/mises-a-jour` | `/en/news` | News index |
| `/site`, `/recherche-search` | `/en` | No search page |

Child action URLs in the crawl, all sent to the impact page:

- `/en/our-actions/feeding-elephants-in-need`
- `/en/our-actions/educate-the-public-about-elephants`
- `/en/our-actions/what-we-have-achieved`
- `/en/our-actions/animal-communication`
- `/en/our-actions/foot-care`
- `/en/our-actions/improving-the-daily-lives-of-working-elephants`
- `/fr/nos-actions/ce-que-nous-avons-accompli`
- `/fr/nos-actions/sensibiliser-le-public-sur-la-situation-des-elephants`
- `/fr/nos-actions/soin-des-pieds`
- `/fr/nos-actions/ameliorer-le-quotidien-des-elephants-qui-travaillent`
- `/fr/nos-actions/nourrir-les-elephants-en-difficulte`
- `/fr/nos-actions/communiquer-avec-les-animaux`

## Dated posts

The 27 known dated URLs redirect directly to their 15 imported stories.
English and French versions of a story share one English destination.
`src/lib/content/wordpress-post-redirects.json` contains the exact mapping.
An unknown dated URL still falls back to `/en/news`.

English:

- `/2026/06/08/newsletter-june-2026-one-more-free-elephant-in-the-world`
- `/2025/02/09/newsletter-february-2025-funding-urgently-needed-for-the-sanctuary-and-lucky`
- `/2022/08/20/update-august-2022`
- `/2022/01/21/update-on-lucky-january-2022`
- `/2021/10/17/update-on-lucky-october-2021`
- `/2021/09/07/update-on-lucky-september-2021`
- `/2021/01/05/update-on-january-2021`
- `/2020/09/29/update-on-september-2020`
- `/2019/08/31/update-on-august-2019`
- `/2019/04/29/update-on-april-2019`
- `/2018/08/11/update-on-august-2018`
- `/2018/01/18/update-on-january-2018`
- `/2017/09/08/searching-for-sanctuary-in-the-rooftop-of-the-world-2017`
- `/2016/11/08/seeing-elephant-feet-in-my-sleep-2016`

French:

- `/2026/06/08/newsletter-juin-2026-une-elephante-libre-de-plus-dans-le-monde`
- `/2025/07/06/inondations-imminentes-protegeons-lucky`
- `/2025/02/09/newsletter-fevrier-2025-urgence-de-financement-pour-le-sanctuaire-et-lucky`
- `/2022/08/20/mise-a-jour-aout-2022`
- `/2022/01/17/mise-a-jour-lucky-janvier-2022`
- `/2021/10/17/mise-a-jour-lucky-octobre-2021`
- `/2021/09/07/mise-a-jour-lucky-septembre-2021`
- `/2021/01/05/mise-a-jour-janvier-2021`
- `/2020/09/29/mise-a-jour-septembre-2020`
- `/2019/08/31/mise-a-jour-aout-2019`
- `/2019/04/29/mise-a-jour-avril-2019`
- `/2018/08/28/mise-a-jour-aout-2018`
- `/2018/01/18/mise-a-jour-janvier-2018`

Re-crawl the sitemap before launch and add any new path to
`src/lib/redirects.ts`. The dated-post pattern already covers a new
`/YYYY/MM/DD/slug`.
