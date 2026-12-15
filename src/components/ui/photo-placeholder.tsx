/**
 * Honest stand-in for a photo that only the association can supply
 * (spec §4: own photos only, no stock). Clearly marked TODO(client).
 */
export function PhotoPlaceholder({
  label,
  className,
}: {
  /** Describes the photo to come; also used as the accessible name. */
  label: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`flex items-center justify-center border border-dashed border-ink-900/20 bg-sand-100 ${className ?? ""}`}
    >
      <span className="max-w-[28ch] px-6 py-3 text-center text-sm text-ink-500">
        {label}
      </span>
    </div>
  );
}
