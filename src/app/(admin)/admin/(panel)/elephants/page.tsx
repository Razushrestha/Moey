import Link from "next/link";
import { dbConnect } from "@/lib/db/mongoose";
import { Elephant } from "@/lib/db/models";
import { adminCopy } from "@/lib/admin/copy";

export default async function AdminElephantsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  await dbConnect();
  const elephants = await Elephant.find().sort({ order: 1, name: 1 }).lean();
  const t = adminCopy.common;

  return (
    <main>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-4xl text-ink-900">{adminCopy.nav.elephants}</h1>
        <Link href="/admin/elephants/new" className="font-semibold text-forest-800 hover:underline">
          {t.new}
        </Link>
      </div>
      {error === "invalid" && <p role="alert" className="mt-4 text-donate-700">{t.invalid}</p>}
      {elephants.length === 0 ? (
        <p className="mt-8 text-ink-700">{t.empty}</p>
      ) : (
        <ul className="mt-8 divide-y divide-ink-900/10 border-y border-ink-900/10">
          {elephants.map((elephant) => (
            <li key={String(elephant._id)} className="flex items-center justify-between py-3">
              <Link href={`/admin/elephants/${elephant.slug}`} className="font-medium hover:underline">
                {elephant.name}
              </Link>
              <span className="text-sm text-ink-500">{elephant.published ? t.published : "—"}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
