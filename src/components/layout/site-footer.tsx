import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SiteLogo } from "./site-logo";
import { NewsletterForm } from "@/components/home/newsletter-form";

/**
 * Copyright year, computed once at prerender time. Cache Components
 * requires current-time reads to live inside a "use cache" boundary.
 */
async function BuildYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  const t = useTranslations("Footer");
  const tNav = useTranslations("Nav");
  const tSite = useTranslations("Site");
  const tNewsletter = useTranslations("Home.newsletter");

  const sections = [
    {
      title: t("explore"),
      links: [
        { href: "/elephants", label: tNav("elephants") },
        { href: "/impact", label: tNav("impact") },
        { href: "/visit", label: tNav("visit") },
        { href: "/news", label: tNav("news") },
        { href: "/about", label: tNav("about") },
      ],
    },
    {
      title: t("legal"),
      links: [
        { href: "/contact", label: tNav("contact") },
        { href: "/privacy", label: tNav("privacy") },
        { href: "/cookies", label: tNav("cookies") },
        { href: "/legal", label: tNav("legal") },
      ],
    },
  ] as const;

  return (
    <footer className="bg-forest-900 text-sand-100">
      <div className="grid w-full gap-10 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-12">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <SiteLogo size={56} alt="" />
            <p className="font-serif text-lg font-semibold text-white">
              {tSite("name")}
            </p>
          </div>
          <p className="text-sm text-sand-200">{tSite("tagline")}</p>
          <p className="text-sm text-sand-200">{t("founded")}</p>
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
                    className="text-sand-100 underline-offset-4 hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-1">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-sand-200">
            {tNav("donate")}
          </h2>
          <Link
            href="/donate"
            className="inline-flex h-11 w-fit items-center justify-center rounded-full bg-donate-600 px-6 font-semibold text-white transition-colors hover:bg-donate-700"
          >
            {tNav("donate")}
          </Link>

          <div className="mt-2 border-t border-white/10 pt-4">
            <h3 className="font-serif text-2xl text-white">{tNewsletter("title")}</h3>
            <p className="mt-2 text-sm leading-relaxed text-sand-200">
              {tNewsletter("text")}
            </p>
            <div className="mt-3 text-sand-100">
              <NewsletterForm />
            </div>
            <p id="newsletter-note" className="mt-2 text-xs text-sand-200">
              {tNewsletter("privacy")}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="w-full px-4 py-5 text-sm text-sand-200 sm:px-8 lg:px-12">
          © <BuildYear /> {tSite("name")}
        </p>
      </div>
    </footer>
  );
}
