"use client";

import { useActionState, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { startDonation } from "@/lib/actions/checkout";
import type { DonateState } from "@/lib/actions/donate";
import {
  DONATION_DESIGNATIONS,
  type DonationDesignation,
  type DonationFrequency,
} from "@/lib/donations/config";
import { CURRENCIES, formatMoney, type Currency } from "@/lib/money";
import type { DonationSettingsView } from "@/lib/data/types";
import { isBlankCopy } from "@/lib/content/copy";

const initialState: DonateState = { status: "idle" };
const subscribeToHydration = () => () => {};
const clientIsReady = () => true;
const serverIsReady = () => false;

function isDesignation(value: string): value is DonationDesignation {
  return (DONATION_DESIGNATIONS as readonly string[]).includes(value);
}

/**
 * The donate form (spec §6). Reads preselections from the URL
 * (?frequency=monthly, ?designation=night-shelter, ?elephant=begam-kali,
 * ?cancelled=1) — the links Phase 2/3 pages point here with. Validation is
 * server-side; this component only mirrors the constraints for convenience.
 */
export function DonateForm({
  monthlyAmounts,
  onceAmounts,
  customMinimumMinor,
}: DonationSettingsView) {
  const t = useTranslations("DonateForm");
  const locale = useLocale() as "fr" | "en";
  const searchParams = useSearchParams();
  // A native radio can change before React attaches the handler that updates
  // the available presets and the submitted amount. Wait for hydration.
  const ready = useSyncExternalStore(subscribeToHydration, clientIsReady, serverIsReady);
  const [state, formAction, isPending] = useActionState(
    startDonation,
    initialState,
  );

  const [frequency, setFrequency] = useState<DonationFrequency>(() =>
    searchParams.get("frequency") === "once" ? "once" : "monthly",
  );
  const [currency, setCurrency] = useState<Currency>("CHF");
  const [designation, setDesignation] = useState<DonationDesignation>(() => {
    const fromDesignation = searchParams.get("designation");
    if (fromDesignation && isDesignation(fromDesignation)) return fromDesignation;
    const fromElephant = searchParams.get("elephant");
    if (fromElephant && isDesignation(fromElephant)) return fromElephant;
    return "general";
  });
  const [selectedPreset, setSelectedPreset] = useState<number | "custom">(1);
  const [customValue, setCustomValue] = useState("");

  const presets = frequency === "monthly" ? monthlyAmounts : onceAmounts;
  const options = presets[currency];
  const minimumMinor = customMinimumMinor[currency];

  const amountMinor = useMemo(() => {
    if (selectedPreset === "custom") {
      const parsed = Number.parseFloat(customValue.replace(",", "."));
      return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
    }
    return options[selectedPreset]?.amountMinor ?? options[0]?.amountMinor ?? 0;
  }, [selectedPreset, customValue, options]);

  const amountValid = amountMinor >= minimumMinor;
  const formattedAmount = amountValid
    ? formatMoney(amountMinor, currency, locale)
    : null;

  const cancelled = searchParams.get("cancelled") === "1";

  const radioClass =
    "flex min-h-11 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-sand-200 bg-white px-2 py-2.5 text-center text-sm font-semibold wrap-anywhere text-forest-900 transition-colors hover:border-forest-200 has-checked:border-forest-700 has-checked:bg-forest-50 has-checked:ring-1 has-checked:ring-forest-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest-700 sm:px-3 sm:text-base";

  return (
    <form action={formAction} noValidate inert={!ready} aria-busy={!ready} className="flex min-w-0 flex-col gap-5 sm:gap-6">
      <input type="hidden" name="frequency" value={frequency} />
      <input type="hidden" name="currency" value={currency} />
      <input type="hidden" name="amountMinor" value={amountMinor} />
      <input type="hidden" name="locale" value={locale} />
      <div aria-hidden="true" className="hidden">
        <label htmlFor="donate-website">{t("honeypot")}</label>
        <input id="donate-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {cancelled && (
        <p
          role="status"
          className="rounded-xl border border-sand-300 bg-sand-100 p-4 text-ink-700"
        >
          {t("cancelled")}
        </p>
      )}

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-semibold text-forest-900">
          {t("frequencyLabel")}
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {(["monthly", "once"] as const).map((value) => (
            <label key={value} className={`${radioClass} min-h-14`}>
              <input
                type="radio"
                name="frequencyChoice"
                checked={frequency === value}
                onChange={() => {
                  setFrequency(value);
                  setSelectedPreset(1);
                }}
                className="sr-only"
              />
              <span>{t(`frequency.${value}`)}</span>
              {value === "monthly" && (
                <span className="text-xs font-normal text-forest-700">
                  {t("frequency.monthlyHint")}
                </span>
              )}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-semibold text-forest-900">
          {t("currencyLabel")}
        </legend>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {CURRENCIES.map((value) => (
            <label key={value} className={radioClass}>
              <input
                type="radio"
                name="currencyChoice"
                checked={currency === value}
                onChange={() => {
                  setCurrency(value);
                  setSelectedPreset(1);
                }}
                className="sr-only"
              />
              <span>{value}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="min-w-0" aria-describedby={state.fieldErrors?.amount ? "amount-error" : undefined}>
        <legend className="mb-2 text-sm font-semibold text-forest-900">
          {t("amountLabel")}
        </legend>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {options.map((option, index) => (
            <label key={option.amountMinor} className={radioClass}>
              <input
                type="radio"
                name="amountPreset"
                checked={selectedPreset === index}
                onChange={() => setSelectedPreset(index)}
                className="sr-only"
              />
              <span>{formatMoney(option.amountMinor, currency, locale)}</span>
              {option.impactLine[locale] && (
                <span className="text-xs font-normal text-ink-500">
                  {option.impactLine[locale]}
                </span>
              )}
            </label>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-sand-200 bg-white px-3 py-2 has-checked:border-forest-700 has-checked:bg-forest-50 sm:px-4">
          <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm font-medium text-forest-900">
            <input
              type="radio"
              name="amountPreset"
              checked={selectedPreset === "custom"}
              onChange={() => setSelectedPreset("custom")}
              className="size-4 shrink-0 accent-forest-700"
            />
            {t("customAmountLabel")}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="decimal"
              min={minimumMinor / 100}
              step="0.01"
              value={customValue}
              onFocus={() => setSelectedPreset("custom")}
              onChange={(event) => {
                // Typing here selects the custom amount instead of a preset.
                setSelectedPreset("custom");
                setCustomValue(event.target.value);
              }}
              aria-label={t("customAmountLabel")}
              aria-describedby={state.fieldErrors?.amount ? "donate-custom-hint amount-error" : "donate-custom-hint"}
              className="h-10 w-24 rounded-lg border border-sand-300 bg-white px-2 text-forest-900 sm:w-28"
            />
            <span aria-hidden="true" className="text-xs font-medium text-ink-500">{currency}</span>
          </div>
        </div>
        <p id="donate-custom-hint" className="mt-2 text-sm text-ink-500">
          {t("customAmountHint", {
            minimum: formatMoney(minimumMinor, currency, locale),
          })}
        </p>
        {state.fieldErrors?.amount && (
          <p id="amount-error" role="alert" className="mt-2 text-sm font-medium text-donate-700">
            {t("errors.amount", {
              minimum: formatMoney(minimumMinor, currency, locale),
            })}
          </p>
        )}
      </fieldset>

      <div className="flex min-w-0 flex-col gap-2">
        <label htmlFor="donate-designation" className="text-sm font-semibold text-forest-900">
          {t("designationLabel")}
        </label>
        <select
          id="donate-designation"
          name="designation"
          value={designation}
          onChange={(event) => setDesignation(event.target.value as DonationDesignation)}
          className="h-12 min-w-0 rounded-xl border border-sand-300 bg-white px-3 text-sm text-forest-900 sm:px-4 sm:text-base"
        >
          {DONATION_DESIGNATIONS.map((value) => (
            isBlankCopy(t(`designations.${value}`)) ? null : (
              <option key={value} value={value}>
                {t(`designations.${value}`)}
              </option>
            )
          ))}
        </select>
      </div>

      <fieldset className="flex min-w-0 flex-col gap-4">
        <legend className="mb-2 text-sm font-semibold text-forest-900">{t("donorTitle")}</legend>
        <div className="flex flex-col gap-2">
          <label htmlFor="donate-name" className="font-medium text-ink-900">
            {t("name")}
          </label>
          <input
            id="donate-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            maxLength={200}
            aria-invalid={Boolean(state.fieldErrors?.name)}
            aria-describedby={state.fieldErrors?.name ? "donate-name-error" : undefined}
            className="h-12 w-full rounded-xl border border-sand-300 bg-white px-3 text-forest-900 sm:px-4"
          />
          {state.fieldErrors?.name && (
            <p id="donate-name-error" role="alert" className="text-sm font-medium text-donate-700">
              {t("errors.name")}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="donate-email" className="font-medium text-ink-900">
            {t("email")}
          </label>
          <input
            id="donate-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-invalid={Boolean(state.fieldErrors?.email)}
            aria-describedby={state.fieldErrors?.email ? "donate-email-error" : undefined}
            className="h-12 w-full rounded-xl border border-sand-300 bg-white px-3 text-forest-900 sm:px-4"
          />
          {state.fieldErrors?.email && (
            <p id="donate-email-error" role="alert" className="text-sm font-medium text-donate-700">
              {t("errors.email")}
            </p>
          )}
        </div>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="newsletterConsent" className="mt-1 size-4 shrink-0 accent-forest-700" />
          <span>
            <span className="font-medium text-ink-900">{t("newsletterLabel")}</span>
            <span className="block text-sm text-ink-500">{t("newsletterNote")}</span>
          </span>
        </label>
      </fieldset>

      <div className="flex flex-col gap-3 rounded-xl bg-forest-50 p-3 sm:p-4">
        <button
          type="submit"
          name="provider"
          value="stripe"
          disabled={isPending}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-donate-600 px-4 py-2 text-center font-semibold text-white transition-colors hover:bg-donate-700 disabled:opacity-60 sm:text-lg"
        >
          {isPending
            ? t("submitting")
            : formattedAmount
              ? t("submitAmount", { amount: formattedAmount })
              : t("submit")}
        </button>
        <button
          type="submit"
          name="provider"
          value="paypal"
          disabled={isPending}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-forest-200 bg-white px-4 py-2 text-center font-semibold text-forest-900 transition-colors hover:bg-forest-50 disabled:opacity-60"
        >
          {t("paypalSubmit")}
        </button>
        <p className="text-center text-sm text-ink-500">{t("secureNote")}</p>
      </div>

      {state.status === "unavailable" && (
        <div
          role="status"
          className="rounded-xl border border-ink-900/10 bg-sand-100 p-6"
        >
          <p className="font-semibold text-ink-900">{t("unavailable.title")}</p>
          <p className="mt-1 text-ink-700">{t("unavailable.body")}</p>
        </div>
      )}
      {state.status === "error" && (
        <p role="alert" className="text-sm font-medium text-donate-700">
          {t("error")}
        </p>
      )}
      {state.status === "limited" && (
        <p role="alert" className="text-sm font-medium text-donate-700">
          {t("limited")}
        </p>
      )}
    </form>
  );
}
