import { savePost } from "@/lib/actions/admin-content";
import { adminCopy } from "@/lib/admin/copy";
import { Field, SaveBar } from "./fields";

export function PostForm({
  slug = "",
  titleFr = "",
  titleEn = "",
  excerptFr = "",
  excerptEn = "",
  bodyFr = "",
  bodyEn = "",
  published = false,
  saved = false,
  lockSlug = false,
}: {
  slug?: string;
  titleFr?: string;
  titleEn?: string;
  excerptFr?: string;
  excerptEn?: string;
  bodyFr?: string;
  bodyEn?: string;
  published?: boolean;
  saved?: boolean;
  lockSlug?: boolean;
}) {
  const t = adminCopy.common;
  return (
    <form action={savePost} className="mt-8 flex max-w-2xl flex-col gap-4">
      <Field label={t.slug} name="slug" defaultValue={slug} readOnly={lockSlug} />
      <Field label={t.titleFr} name="titleFr" defaultValue={titleFr} />
      <Field label={t.titleEn} name="titleEn" defaultValue={titleEn} />
      <Field label={t.excerptFr} name="excerptFr" defaultValue={excerptFr} type="textarea" />
      <Field label={t.excerptEn} name="excerptEn" defaultValue={excerptEn} type="textarea" />
      <Field label={t.bodyFr} name="bodyFr" defaultValue={bodyFr} type="textarea" />
      <Field label={t.bodyEn} name="bodyEn" defaultValue={bodyEn} type="textarea" />
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="published" defaultChecked={published} />
        {t.published}
      </label>
      {lockSlug && <p className="text-sm text-ink-500">{t.slugLocked}</p>}
      <SaveBar saved={saved} />
    </form>
  );
}
