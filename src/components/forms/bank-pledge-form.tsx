"use client";

import { useActionState, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pledgeBankTransfer, type BankPledgeState } from "@/lib/actions/bank";
import {
  DONATION_DESIGNATIONS,
  type DonationDesignation,
} from "@/lib/donations/config";
import { CURRENCIES, formatMoney, type Currency } from "@/lib/money";
import type { DonationSettingsView } from "@/lib/data/types";
import { isBlankCopy } from "@/lib/content/copy";

const initialState: BankPledgeState = { status: "idle" };

/**
 * Registers a bank transfer the donor is about to send. Shown only when
 * the association has published its account details. The pledge stays
 * pending until the money is confirmed.
 */
export function BankPledgeForm({
  onceAmounts,
  customMinimumMinor,
}: Pick<DonationSettingsView, "onceAmounts" | "customMinimumMinor">) {
  const t = useTranslations("BankPledge");
  const tForm = useTranslations("DonateForm");
  const locale = useLocale() as "fr" | "en";
  const [state, formAction, isPending] = useActionState(
    pledgeBankTransfer,
    initialState,
  );
  const [currency, setCurrency] = useState<Currency>("CHF");
  const [designation, setDesignation] = useState<DonationDesignation>("general");
  const [amount, setAmount] = useState("");

  const minimumMinor = customMinimumMinor[currency];
  const amountMinor = useMemo(() => {
    const parsed = Number.parseFloat(amount.replace(",", "."));
    return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
  }, [amount]);

  if (state.status === "success" && state.reference) {
    return (
      <div
        role="status"
        className="rounded-xl border border-forest-200 bg-forest-50 p-6"
      >
        <p className="font-semibold text-forest-800">{t("successTitle")}</p>
        <p className="mt-2 leading-relaxed text-ink-700">{t("successBody")}</p>
        <p className="mt-4 font-mono text-lg font-semibold text-ink-900">
          {state.reference}
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="mt-6 flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <div aria-hidden="true" className="hidden">
        <label htmlFor="bank-website">{tForm("honeypot")}</label>
        <input id="bank-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="currency" value={currency} />
      <input type="hidden" name="amountMinor" value={amountMinor} />

      <div className="grid grid-cols-3 gap-3">
        {CURRENCIES.map((value) => (
          <label
            key={value}
            className="flex cursor-pointer items-center justify-center rounded-xl border border-ink-900/20 bg-white px-3 py-2 font-medium has-checked:border-forest-700 has-checked:bg-forest-50"
          >
            <input
              type="radio"
              name="bankCurrency"
              checked={currency === value}
              onChange={() => setCurrency(value)}
              className="sr-only"
            />
            {value}
          </label>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="bank-amount" className="font-medium text-ink-900">
          {t("amount")}
        </label>
        <input
          id="bank-amount"
          type="number"
          inputMode="decimal"
          min={minimumMinor / 100}
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          aria-invalid={Boolean(state.fieldErrors?.amount)}
          className="h-12 w-full rounded-xl border border-ink-900/20 bg-white px-4 text-ink-900"
        />
        <p className="text-sm text-ink-500">
          {tForm("customAmountHint", {
            minimum: formatMoney(minimumMinor, currency, locale),
          })}
        </p>
        <p className="text-sm text-ink-500">{t("presetsHint")}</p>
        <ul className="flex flex-wrap gap-2">
          {onceAmounts[currency].map((option) => (
            <li key={option.amountMinor}>
              <button
                type="button"
                onClick={() => setAmount((option.amountMinor / 100).toFixed(2))}
                className="rounded-full border border-ink-900/15 px-3 py-1 text-sm text-ink-700 hover:bg-white"
              >
                {formatMoney(option.amountMinor, currency, locale)}
              </button>
            </li>
          ))}
        </ul>
        {state.fieldErrors?.amount && (
          <p role="alert" className="text-sm font-medium text-donate-700">
            {tForm("errors.amount", {
              minimum: formatMoney(minimumMinor, currency, locale),
            })}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="bank-designation" className="font-medium text-ink-900">
          {tForm("designationLabel")}
        </label>
        <select
          id="bank-designation"
          name="designation"
          value={designation}
          onChange={(event) =>
            setDesignation(event.target.value as DonationDesignation)
          }
          className="h-12 rounded-xl border border-ink-900/20 bg-white px-4 text-ink-900"
        >
          {DONATION_DESIGNATIONS.map((value) => (
            isBlankCopy(tForm(`designations.${value}`)) ? null : (
              <option key={value} value={value}>
                {tForm(`designations.${value}`)}
              </option>
            )
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="bank-name" className="font-medium text-ink-900">
          {tForm("name")}
        </label>
        <input
          id="bank-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          maxLength={200}
          aria-invalid={Boolean(state.fieldErrors?.name)}
          className="h-12 w-full rounded-xl border border-ink-900/20 bg-white px-4 text-ink-900"
        />
        {state.fieldErrors?.name && (
          <p role="alert" className="text-sm font-medium text-donate-700">
            {tForm("errors.name")}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="bank-email" className="font-medium text-ink-900">
          {tForm("email")}
        </label>
        <input
          id="bank-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          aria-invalid={Boolean(state.fieldErrors?.email)}
          className="h-12 w-full rounded-xl border border-ink-900/20 bg-white px-4 text-ink-900"
        />
        {state.fieldErrors?.email && (
          <p role="alert" className="text-sm font-medium text-donate-700">
            {tForm("errors.email")}
          </p>
        )}
      </div>

      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" name="newsletterConsent" className="mt-1" />
        <span className="text-sm text-ink-700">{tForm("newsletterLabel")}</span>
      </label>

      <div>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-12 items-center justify-center rounded-full bg-forest-700 px-8 font-semibold text-white transition-colors hover:bg-forest-800 disabled:opacity-60"
        >
          {isPending ? t("submitting") : t("submit")}
        </button>
      </div>

      {state.status === "unavailable" && (
        <p role="status" className="text-sm text-ink-700">
          {t("unavailable")}
        </p>
      )}
      {state.status === "limited" && (
        <p role="alert" className="text-sm font-medium text-donate-700">{tForm("limited")}</p>
      )}
      {state.status === "error" && (
        <p role="alert" className="text-sm font-medium text-donate-700">
          {t("error")}
        </p>
      )}
    </form>
  );
}
