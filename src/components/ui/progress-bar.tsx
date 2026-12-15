import { formatMoney, type Currency } from "@/lib/money";

/**
 * Accessible campaign progress. When the goal is not confirmed yet we show
 * an honest "to be confirmed" state instead of inventing a figure.
 */
export function ProgressBar({
  raisedMinor,
  goalMinor,
  currency,
  locale,
  label,
  goalToBeConfirmedLabel,
  raisedOfGoalLabel,
}: {
  raisedMinor: number;
  goalMinor: number | null;
  currency: Currency;
  locale: string;
  label: string;
  goalToBeConfirmedLabel: string;
  /** ICU message: {raised} and {goal} placeholders. */
  raisedOfGoalLabel: string;
}) {
  if (!goalMinor || goalMinor <= 0) {
    return <p className="text-sm italic text-ink-500">{goalToBeConfirmedLabel}</p>;
  }

  const percent = Math.min(100, Math.round((raisedMinor / goalMinor) * 100));

  return (
    <div className="flex flex-col gap-2">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={goalMinor}
        aria-valuenow={raisedMinor}
        aria-valuetext={`${percent}%`}
        className="h-3 overflow-hidden rounded-full bg-sand-200"
      >
        <div
          className="h-full rounded-full bg-forest-600"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-sm font-medium text-ink-700">
        {raisedOfGoalLabel
          .replace("{raised}", formatMoney(raisedMinor, currency, locale))
          .replace("{goal}", formatMoney(goalMinor, currency, locale))}
      </p>
    </div>
  );
}
