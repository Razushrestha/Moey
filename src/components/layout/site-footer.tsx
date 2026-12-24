import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getContactSettings } from "@/lib/data/cached";
import { SiteLogo } from "./site-logo";
import { SocialLinks } from "./social-links";
import { NewsletterForm } from "@/components/home/newsletter-form";
import { VisitVolunteer } from "@/components/home/visit-volunteer";

/**
 * Copyright year, computed once at prerender time. Cache Components
 * requires current-time reads to live inside a "use cache" boundary.
 */
async function BuildYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

function formatPhone(whatsapp: string) {
  if (whatsapp === "9779803514837") return "980-3514837";
  return whatsapp;
}

export async function SiteFooter() {
  const locale = (await getLocale()) as "fr" | "en";
  const t = await getTranslations("Footer");
  const tNav = await getTranslations("Nav");
  const tSite = await getTranslations("Site");
  const tNewsletter = await getTranslations("Home.newsletter");
  const settings = await getContactSettings();
  const email = settings.email || t("email");
  const phone = settings.whatsapp ? formatPhone(settings.whatsapp) : t("phone");
  const phoneHref = settings.whatsapp
    ? `tel:+${settings.whatsapp}`
    : "tel:+9779803514837";

  const sections = [
    {
      title: t("explore"),
      links: [
        { href: "/impact", label: tNav("impact") },
        { href: "/gallery", label: tNav("gallery") },
        { href: "/news", label: tNav("news") },
        { href: "/volunteer", label: tNav("volunteer") },
        { href: "/education", label: tNav("education") },
        { href: "/about", label: tNav("about") },
      ],
    },
    {
      title: t("legal"),
      links: [
        { href: "/contact", label: tNav("contact") },
      ],
    },
  ] as const;

  return (
    <footer className="bg-forest-900 pb-20 text-sand-100 md:pb-0">
      <VisitVolunteer />

      <div className="grid w-full gap-10 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.35fr_0.75fr_0.85fr_1.25fr] lg:gap-16 lg:px-12">
        <div className="flex flex-col gap-4">
          <Link href="/" className="flex w-fit items-center gap-3 focus-visible:outline-white" aria-label={tSite("name")}>
            <SiteLogo size={64} alt="" onDark />
            <span className="font-serif text-lg text-white">{tSite("name")}</span>
          </Link>
          <p className="text-sm leading-relaxed text-sand-200">{tSite("tagline")}</p>
          <p className="text-sm leading-relaxed text-sand-200">{t("founded")}</p>

          <address className="flex flex-col gap-2 text-sm not-italic text-sand-100">
            <a href={phoneHref} className="w-fit underline-offset-4 hover:underline focus-visible:outline-white">
              {phone}
            </a>
            <a href={`mailto:${email}`} className="w-fit underline-offset-4 hover:underline focus-visible:outline-white">
              {email}
            </a>
            <p className="text-sand-200">{t("location")}</p>
            {settings.address[locale] && (
              <p className="whitespace-pre-line text-sand-200">{settings.address[locale]}</p>
            )}
          </address>

          <SocialLinks
            labels={{
              facebook: t("facebook"),
              instagram: t("instagram"),
              youtube: t("youtube"),
            }}
          />
        </div>

        {sections.map((section) => (
          <nav key={section.title} aria-label={section.title}>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-sand-200">
              {section.title}
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sand-100 underline-offset-4 hover:underline focus-visible:outline-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="flex flex-col gap-4">
          <h2 className="font-serif text-2xl text-white">{tNewsletter("title")}</h2>
          <p className="text-sm leading-relaxed text-sand-200">{tNewsletter("text")}</p>
          <NewsletterForm tone="dark" />
          <p id="newsletter-note" className="text-xs leading-relaxed text-sand-200">
            {tNewsletter("privacy")}
          </p>
          <Link
            href="/donate"
            className="mt-1 inline-flex h-11 w-fit items-center justify-center rounded-full bg-white px-6 font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
          >
            {tNav("donate")}
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="flex w-full flex-col gap-3 px-4 py-5 text-sm text-sand-200 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <p>
            <BuildYear /> {tSite("name")} || {t("copyright")}
          </p>
        </div>
      </div>
    </footer>
  );
}
