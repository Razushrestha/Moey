"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

/**
 * Sticky mobile Donate bar (spec §4). Hidden on desktop, and on the donate
 * and thank-you pages where the donation form must stay fully visible.
 * The layout reserves matching bottom padding on <main>, so the bar never
 * covers content or form fields.
 */
export function MobileDonateBar() {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  if (pathname.startsWith("/donate") || pathname.startsWith("/thank-you")) {
    return null;
  }

  return (
    <aside
      aria-label={t("donate")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-900/10 bg-sand-50/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden"
    >
      <Link
        href="/donate"
        className="flex h-12 w-full items-center justify-center rounded-full bg-donate-600 font-semibold text-white transition-colors hover:bg-donate-700"
      >
        {t("donate")}
      </Link>
    </aside>
  );
}
