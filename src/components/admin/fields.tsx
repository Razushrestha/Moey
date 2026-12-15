import { adminCopy } from "@/lib/admin/copy";

export const fieldClass =
  "h-11 w-full rounded-lg border border-ink-900/20 bg-white px-3 font-normal";

export const areaClass =
  "min-h-28 w-full rounded-lg border border-ink-900/20 bg-white px-3 py-2 font-normal";

export function Field({
  label,
  name,
  defaultValue = "",
  type = "text",
  readOnly = false,
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: string;
  readOnly?: boolean;
}) {
  const className = type === "textarea" ? areaClass : fieldClass;
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-ink-900">
      {label}
      {type === "textarea" ? (
        <textarea name={name} defaultValue={defaultValue} readOnly={readOnly} className={className} />
      ) : (
        <input name={name} type={type} defaultValue={defaultValue} readOnly={readOnly} className={className} />
      )}
    </label>
  );
}

export function SaveBar({ saved }: { saved: boolean }) {
  return (
    <div className="flex items-center gap-4">
      <button
        type="submit"
        className="inline-flex h-11 items-center justify-center rounded-full bg-forest-700 px-6 font-semibold text-white"
      >
        {adminCopy.common.save}
      </button>
      {saved && <p role="status">{adminCopy.common.saved}</p>}
    </div>
  );
}
