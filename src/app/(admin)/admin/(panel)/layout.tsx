import Link from "next/link";
import { signOut } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin/session";
import { adminCopy } from "@/lib/admin/copy";
import { SiteLogo } from "@/components/layout/site-logo";

/** Session and the database are read on every request, so this segment stays blocking. */
export const instant = false;

const links = [
  ["/", adminCopy.nav.home],
  ["/elephants", adminCopy.nav.elephants],
  ["/campaigns", adminCopy.nav.campaigns],
  ["/news", adminCopy.nav.news],
  ["/donations", adminCopy.nav.donations],
  ["/settings", adminCopy.nav.settings],
] as const;

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-900/10 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4">
          <span className="flex items-center gap-3">
            <SiteLogo size={40} alt="" />
            <span className="font-serif text-xl text-ink-900">{adminCopy.title}</span>
          </span>
          <nav aria-label={adminCopy.title} className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {links.map(([href, label]) => (
              <Link key={href} href={`/admin${href === "/" ? "" : href}`} className="text-forest-800 hover:underline">
                {label}
              </Link>
            ))}
            {admin.role === "owner" && (
              <Link href="/admin/team" className="text-forest-800 hover:underline">
                {adminCopy.nav.team}
              </Link>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <Link href="/en" className="text-ink-500 hover:underline">
              {adminCopy.nav.viewSite}
            </Link>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/admin/login" });
              }}
            >
              <button type="submit" className="font-medium text-ink-700 hover:underline">
                {adminCopy.nav.signOut}
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-10">{children}</div>
    </div>
  );
}
