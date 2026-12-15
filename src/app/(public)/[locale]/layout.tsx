import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { pageMetadata, siteUrl } from "@/lib/seo/metadata";
import { PrivacyAnalytics } from "@/components/analytics/privacy-analytics";
import { SkipLink } from "@/components/layout/skip-link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileDonateBar } from "@/components/layout/mobile-donate-bar";
import "./globals.css";

// Two typefaces at most (spec §4), both with latin-ext for French accents.
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  variable: "--font-source-serif",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: Pick<LayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const home = pageMetadata(locale, "", {
    title: t("title"),
    description: t("description"),
  });

  return {
    metadataBase: new URL(siteUrl()),
    ...home,
    title: { default: t("title"), template: "%s — Association Moey" },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const organization = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: "Association Moey",
    url: siteUrl(),
    foundingDate: "2013",
    founder: { "@type": "Person", name: "Lena Quénard" },
    description: t("description"),
    areaServed: "Nepal",
    location: {
      "@type": "Place",
      name: "Sauraha",
      address: { addressLocality: "Sauraha", addressCountry: "NP" },
    },
  };

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${sourceSerif.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-sand-50 font-sans text-ink-900 antialiased">
        <NextIntlClientProvider>
          <SkipLink />
          <SiteHeader />
          {/* Bottom padding reserves space for the sticky mobile Donate bar,
              so it never covers content or form fields (spec §4). */}
          <main id="content" className="flex-1 pb-20 md:pb-0">
            {children}
          </main>
          <SiteFooter />
          <MobileDonateBar />
          <PrivacyAnalytics scriptSrc={process.env.NEXT_PUBLIC_ANALYTICS_SRC ?? ""} />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
            }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
