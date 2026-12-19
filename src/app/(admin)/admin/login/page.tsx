import type { Metadata } from "next";
import { requestMagicLink } from "@/lib/actions/admin-login";
import { adminCopy } from "@/lib/admin/copy";
import { SiteLogo } from "@/components/layout/site-logo";

export const metadata: Metadata = { title: "Connexion — Administration", robots: { index: false } };

export const instant = false;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { sent, error } = await searchParams;
  const t = adminCopy.login;
  const notice =
    sent === "1"
      ? t.sent
      : error === "denied"
        ? t.denied
        : error === "invalid"
          ? t.invalid
          : error === "unavailable"
            ? t.unavailable
            : error === "limited"
              ? t.limited
              : error
              ? t.error
              : null;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-16">
      <SiteLogo size={72} eager />
      <h1 className="mt-6 font-serif text-4xl text-ink-900">{t.title}</h1>
      <p className="mt-3 leading-relaxed text-ink-700">{t.intro}</p>
      {notice && (
        <p role="status" className="mt-6 rounded-xl bg-sand-100 p-4 text-ink-800">
          {notice}
        </p>
      )}
      <form action={requestMagicLink} className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-2 font-medium text-ink-900" htmlFor="admin-email">
          {t.email}
          <input
            id="admin-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="h-12 rounded-xl border border-ink-900/20 bg-white px-4 font-normal"
          />
        </label>
        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center rounded-full bg-forest-700 px-6 font-semibold text-white"
        >
          {t.submit}
        </button>
      </form>
    </main>
  );
}
