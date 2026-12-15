import Link from "next/link";
import { adminCopy } from "@/lib/admin/copy";

const cards = [
  ["/admin/elephants", adminCopy.nav.elephants],
  ["/admin/campaigns", adminCopy.nav.campaigns],
  ["/admin/news", adminCopy.nav.news],
  ["/admin/donations", adminCopy.nav.donations],
  ["/admin/settings", adminCopy.nav.settings],
] as const;

export default function AdminHomePage() {
  return (
    <main>
      <h1 className="font-serif text-4xl text-ink-900">{adminCopy.nav.home}</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-ink-700">{adminCopy.dashboard.intro}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {cards.map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              className="block rounded-2xl border border-ink-900/10 bg-white p-6 font-serif text-2xl text-ink-900 hover:border-forest-700"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
