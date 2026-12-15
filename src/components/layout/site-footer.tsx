import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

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
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="flex flex-col gap-3">
          {/* TODO(client): replace the wordmark with the logo image file. */}
          <p className="font-serif text-lg font-semibold text-white">
            {tSite("name")}
          </p>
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

        <div className="flex flex-col gap-3 sm:col-span-2 lg:col-span-1">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-sand-200">
            {tNav("donate")}
          </h2>
          <Link
            href="/donate"
            className="inline-flex h-11 w-fit items-center justify-center rounded-full bg-donate-600 px-6 font-semibold text-white transition-colors hover:bg-donate-700"
          >
            {tNav("donate")}
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 text-sm text-sand-200 sm:px-6">
          © <BuildYear /> {tSite("name")}
        </p>
      </div>
    </footer>
  );
}
