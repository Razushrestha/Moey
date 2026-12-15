import { CampaignForm } from "@/components/admin/campaign-form";
import { adminCopy } from "@/lib/admin/copy";

export default function NewCampaignPage() {
  return (
    <main>
      <h1 className="font-serif text-4xl text-ink-900">{adminCopy.common.new}</h1>
      <CampaignForm />
    </main>
  );
}
