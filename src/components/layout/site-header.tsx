import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitch } from "./language-switch";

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
 * Sticky header (spec §4): logo, Elephants, Impact, Visit, language switch,
 * and an always-visible Donate button. Mobile menu uses <details>, so it
 * works without JavaScript.
 */
export function SiteHeader() {
  const t = useTranslations("Nav");
  const tLayout = useTranslations("Layout");

  const navLinks = [
    { href: "/elephants", label: t("elephants") },
    { href: "/impact", label: t("impact") },
    { href: "/visit", label: t("visit") },
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-900/10 bg-sand-50/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
        {/* TODO(client): replace the wordmark with the logo image file. */}
        <Link
          href="/"
          className="shrink-0 font-serif text-lg font-semibold tracking-tight text-ink-900"
        >
          Association Moey
        </Link>

        <nav
          aria-label={tLayout("primaryNav")}
          className="ml-auto hidden items-center gap-6 md:flex"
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
          <LanguageSwitch />
        </nav>

        {/* Donate is always visible (spec §4). */}
        <Link
          href="/donate"
          className="ml-auto inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-donate-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-donate-700 md:ml-0"
        >
          {t("donate")}
        </Link>

        {/* Mobile menu — no JavaScript required */}
        <details className="group relative md:hidden">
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
              <hr className="border-ink-900/10" />
              <LanguageSwitch />
            </nav>
          </div>
        </details>
      </div>
    </header>
  );
}
