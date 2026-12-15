import { saveCampaign } from "@/lib/actions/admin-content";
import { CAMPAIGN_STATUSES } from "@/lib/db/models";
import { CURRENCIES } from "@/lib/money";
import { adminCopy } from "@/lib/admin/copy";
import { Field, SaveBar, fieldClass } from "./fields";

export function CampaignForm({
  slug = "",
  titleFr = "",
  titleEn = "",
  bodyFr = "",
  bodyEn = "",
  goalMinor = 0,
  offlineRaisedMinor = 0,
  currency = "CHF",
  status = "draft",
  saved = false,
  lockSlug = false,
}: {
  slug?: string;
  titleFr?: string;
  titleEn?: string;
  bodyFr?: string;
  bodyEn?: string;
  goalMinor?: number;
  offlineRaisedMinor?: number;
  currency?: string;
  status?: string;
  saved?: boolean;
  lockSlug?: boolean;
}) {
  const t = adminCopy.common;
  return (
    <form action={saveCampaign} className="mt-8 flex max-w-2xl flex-col gap-4">
      <Field label={t.slug} name="slug" defaultValue={slug} readOnly={lockSlug} />
      <Field label={t.titleFr} name="titleFr" defaultValue={titleFr} />
      <Field label={t.titleEn} name="titleEn" defaultValue={titleEn} />
      <Field label={t.bodyFr} name="bodyFr" defaultValue={bodyFr} type="textarea" />
      <Field label={t.bodyEn} name="bodyEn" defaultValue={bodyEn} type="textarea" />
      <Field label={t.goal} name="goalMinor" defaultValue={goalMinor} type="number" />
      <Field label={t.offline} name="offlineRaisedMinor" defaultValue={offlineRaisedMinor} type="number" />
      <label className="flex flex-col gap-1 text-sm font-medium">
        {t.currency}
        <select name="currency" defaultValue={currency} className={fieldClass}>
          {CURRENCIES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        {t.status}
        <select name="status" defaultValue={status} className={fieldClass}>
          {CAMPAIGN_STATUSES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </label>
      {lockSlug && <p className="text-sm text-ink-500">{t.slugLocked}</p>}
      <SaveBar saved={saved} />
    </form>
  );
}
