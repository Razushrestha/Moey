import { siteUrl } from "@/lib/seo/metadata";

export function absoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl()}${encodeURI(suffix)}`;
}

export function pageUrl(locale: string, path: string) {
  const suffix = !path || path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl()}/${locale}${encodeURI(suffix)}`;
}

export function jsonLdScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function organizationGraph(description: string, contact?: { email?: string; phone?: string }) {
  const url = pageUrl("en", "");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NGO",
        "@id": `${url}#organization`,
        name: "Association Moey",
        url,
        logo: absoluteUrl("/logo.png"),
        foundingDate: "2013",
        founder: { "@type": "Person", name: "Lena Quénard" },
        description,
        areaServed: "Nepal",
        email: contact?.email || "lena@association-moey.org",
        telephone: contact?.phone || "+9779803514837",
        sameAs: [
          "https://www.facebook.com/asso.moey/",
          "https://www.instagram.com/associationmoey/",
          "https://www.youtube.com/@AssociationMoeyLenaQuenard",
        ],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Sauraha",
          addressRegion: "Bagmati",
          addressCountry: "NP",
        },
        location: { "@id": `${url}#sanctuary` },
      },
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        name: "Association Moey",
        url,
        inLanguage: "en",
        publisher: { "@id": `${url}#organization` },
        description,
      },
      {
        "@type": "Place",
        "@id": `${url}#sanctuary`,
        name: "Elephant Peace Sanctuary",
        description: "Association Moey sanctuary in Sauraha, on the edge of Chitwan National Park, Nepal.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Sauraha",
          addressRegion: "Bagmati",
          postalCode: "44200",
          addressCountry: "NP",
        },
      },
    ],
  };
}

export function breadcrumbList(locale: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: pageUrl(locale, item.path),
    })),
  };
}

export function faqPage(questions: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

export function newsArticle(locale: string, post: {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover?: string;
  publishedAt: string | null;
}) {
  const url = pageUrl(locale, `/news/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt || post.body.slice(0, 160),
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    inLanguage: locale,
    mainEntityOfPage: url,
    url,
    image: post.cover ? [absoluteUrl(post.cover)] : [absoluteUrl("/logo.png")],
    author: { "@type": "Organization", name: "Association Moey", url: pageUrl("en", "") },
    publisher: {
      "@type": "NGO",
      name: "Association Moey",
      logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png") },
    },
  };
}

export function newsCollection(locale: string, posts: { slug: string; title: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Sanctuary news",
    url: pageUrl(locale, "/news"),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: pageUrl(locale, `/news/${post.slug}`),
        name: post.title,
      })),
    },
  };
}
