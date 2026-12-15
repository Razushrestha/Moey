import { saveElephant } from "@/lib/actions/admin-content";
import { adminCopy } from "@/lib/admin/copy";
import { Field, SaveBar } from "./fields";

export function ElephantForm({
  slug = "",
  name = "",
  storyFr = "",
  storyEn = "",
  needsFr = "",
  needsEn = "",
  videoUrl = "",
  order = 0,
  published = false,
  saved = false,
  lockSlug = false,
}: {
  slug?: string;
  name?: string;
  storyFr?: string;
  storyEn?: string;
  needsFr?: string;
  needsEn?: string;
  videoUrl?: string;
  order?: number;
  published?: boolean;
  saved?: boolean;
  lockSlug?: boolean;
}) {
  const t = adminCopy.common;
  return (
    <form action={saveElephant} className="mt-8 flex max-w-2xl flex-col gap-4">
      <Field label={t.slug} name="slug" defaultValue={slug} readOnly={lockSlug} />
      <Field label={t.name} name="name" defaultValue={name} />
      <Field label={t.storyFr} name="storyFr" defaultValue={storyFr} type="textarea" />
      <Field label={t.storyEn} name="storyEn" defaultValue={storyEn} type="textarea" />
      <Field label={t.needsFr} name="needsFr" defaultValue={needsFr} type="textarea" />
      <Field label={t.needsEn} name="needsEn" defaultValue={needsEn} type="textarea" />
      <Field label={t.video} name="videoUrl" defaultValue={videoUrl} />
      <Field label={t.order} name="order" defaultValue={order} type="number" />
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="published" defaultChecked={published} />
        {t.published}
      </label>
      {lockSlug && <p className="text-sm text-ink-500">{t.slugLocked}</p>}
      <SaveBar saved={saved} />
    </form>
  );
}
