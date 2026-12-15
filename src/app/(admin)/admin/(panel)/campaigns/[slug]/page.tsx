import { notFound } from "next/navigation";
import { dbConnect } from "@/lib/db/mongoose";
import { Campaign } from "@/lib/db/models";
import { CampaignForm } from "@/components/admin/campaign-form";

export default async function EditCampaignPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { slug } = await params;
  const { saved } = await searchParams;
  await dbConnect();
  const campaign = await Campaign.findOne({ slug }).lean();
  if (!campaign) notFound();

  return (
    <main>
      <h1 className="font-serif text-4xl text-ink-900">{campaign.title?.fr || campaign.slug}</h1>
      <CampaignForm
        lockSlug
        saved={saved === "1"}
        slug={campaign.slug}
        titleFr={campaign.title?.fr ?? ""}
        titleEn={campaign.title?.en ?? ""}
        bodyFr={campaign.body?.fr ?? ""}
        bodyEn={campaign.body?.en ?? ""}
        goalMinor={campaign.goalMinor ?? 0}
        offlineRaisedMinor={campaign.offlineRaisedMinor ?? 0}
        currency={campaign.currency}
        status={campaign.status}
      />
    </main>
  );
}
