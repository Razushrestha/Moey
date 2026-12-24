import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SiteLogo } from "./site-logo";
import { SocialLinks } from "./social-links";

function MenuIcon() {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
    </svg>
  );
}

/**
 * Sticky header (spec §4): logo, key navigation links,
 * and an always-visible Donate button. Mobile menu uses <details>, so it
 * works without JavaScript.
 */
export function SiteHeader() {
  const t = useTranslations("Nav");
  const tLayout = useTranslations("Layout");
  const tFooter = useTranslations("Footer");
  const socialLabels = {
    facebook: tFooter("facebook"),
    instagram: tFooter("instagram"),
    youtube: tFooter("youtube"),
  };

  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/about", label: t("about") },
    { href: "/gallery", label: t("gallery") },
    { href: "/news", label: t("news") },
    { href: "/education", label: t("education") },
    { href: "/volunteer", label: t("volunteer") },
    { href: "/contact", label: t("contact") },
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-900/10 bg-sand-50/95 backdrop-blur">
      <div className="flex h-20 w-full items-center gap-4 px-4 sm:px-8 min-[1000px]:grid min-[1000px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-12">
        <Link href="/" className="shrink-0 min-[1000px]:justify-self-start" aria-label="Association Moey">
          <SiteLogo size={72} eager />
        </Link>

        <nav
          aria-label={tLayout("primaryNav")}
          className="hidden items-center gap-4 min-[1000px]:flex lg:gap-6"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-ink-700 underline-offset-4 hover:text-ink-900 hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Social icons sit beside Donate; Donate stays always visible (spec §4). */}
        <div className="ml-auto flex shrink-0 items-center gap-2 min-[1000px]:ml-0 min-[1000px]:justify-self-end min-[1000px]:gap-3">
          <div className="hidden sm:block">
            <SocialLinks labels={socialLabels} tone="light" compact />
          </div>
          <Link
            href="/donate"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-donate-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-donate-700"
          >
            {t("donate")}
          </Link>
        </div>

        {/* Mobile menu — no JavaScript required */}
        <details className="group relative min-[1000px]:hidden">
          <summary
            aria-label={tLayout("openMenu")}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink-900 hover:bg-sand-100"
          >
            <MenuIcon />
          </summary>
          <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-ink-900/10 bg-white p-5 shadow-lg">
            <nav
              aria-label={tLayout("primaryNav")}
              className="flex flex-col gap-4"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-base font-medium text-ink-900 underline-offset-4 hover:underline"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-5 border-t border-ink-900/10 pt-4 sm:hidden">
              <SocialLinks labels={socialLabels} tone="light" compact />
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}
