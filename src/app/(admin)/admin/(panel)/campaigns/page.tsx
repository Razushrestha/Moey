import Link from "next/link";
import { dbConnect } from "@/lib/db/mongoose";
import { Campaign } from "@/lib/db/models";
import { adminCopy } from "@/lib/admin/copy";

export default async function AdminCampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  await dbConnect();
  const campaigns = await Campaign.find().sort({ updatedAt: -1 }).lean();
  const t = adminCopy.common;

  return (
    <main>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-4xl text-ink-900">{adminCopy.nav.campaigns}</h1>
        <Link href="/admin/campaigns/new" className="font-semibold text-forest-800 hover:underline">
          {t.new}
        </Link>
      </div>
      {error === "invalid" && <p role="alert" className="mt-4 text-donate-700">{t.invalid}</p>}
      {campaigns.length === 0 ? (
        <p className="mt-8 text-ink-700">{t.empty}</p>
      ) : (
        <ul className="mt-8 divide-y divide-ink-900/10 border-y border-ink-900/10">
          {campaigns.map((campaign) => (
            <li key={String(campaign._id)} className="flex items-center justify-between py-3">
              <Link href={`/admin/campaigns/${campaign.slug}`} className="hover:underline">
                {campaign.title?.fr || campaign.slug}
              </Link>
              <span className="text-sm text-ink-500">{campaign.status}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
