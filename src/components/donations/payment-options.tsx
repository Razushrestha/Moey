import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { QrPaymentCards } from "@/components/donations/qr-payment-cards";
import { CopyIbanButton } from "@/components/forms/copy-iban-button";
import type { BankDetailsView } from "@/lib/data/types";

export function PaymentOptions({ bank, pledgeForm }: {
  bank: BankDetailsView;
  pledgeForm?: ReactNode;
}) {
  const t = useTranslations("DonatePage.otherWays");
  const locale = useLocale() as "en" | "fr";
  const swissAccount = /^CH/i.test(bank.iban.trim());

  return (
    <div className="grid gap-4 sm:gap-5">
      <QrPaymentCards />

      <section aria-labelledby="bank-transfer-title" className="min-w-0 rounded-2xl border border-sand-200 bg-white p-5 sm:p-7 lg:p-8">
        <header className="mx-auto max-w-xl text-center">
          <h3 id="bank-transfer-title" className="font-serif text-2xl text-forest-900 sm:text-3xl">{t("bankTitle")}</h3>
          <p className="mt-2 text-pretty leading-relaxed text-ink-700">{t("bankIntro")}</p>
        </header>

        <div className="mt-6 flex flex-col items-start gap-4 rounded-xl border border-forest-200 bg-forest-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <dl className="min-w-0">
            <dt className="text-sm font-semibold text-forest-700">IBAN</dt>
            <dd className="mt-1 font-mono text-base font-semibold wrap-anywhere text-forest-900 sm:text-xl">{bank.iban}</dd>
          </dl>
          <CopyIbanButton iban={bank.iban} label={t("copyIban")} copied={t("ibanCopied")} failed={t("copyFailed")} />
        </div>

        <div className="mt-2 grid gap-x-8 divide-y divide-sand-200 text-sm sm:grid-cols-2 sm:divide-y-0">
          <dl>
            <BankField label={t("accountHolder")} value={bank.accountHolder} />
            <BankField label={t("beneficiaryAddress")} value={bank.beneficiaryAddress} />
            <BankField label={t("accountNumber")} value={bank.accountNumber} />
          </dl>
          {(bank.bankName || bank.bankAddress) && (
            <dl>
              <BankField label={t("bankName")} value={bank.bankName} />
              <BankField label={t("bankAddress")} value={bank.bankAddress} />
            </dl>
          )}
        </div>

        {(swissAccount || bank.bic) && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {swissAccount && (
              <section aria-labelledby="swiss-transfer-title" className="rounded-xl border border-sand-200 bg-sand-50 p-4">
                <h4 id="swiss-transfer-title" className="font-semibold text-forest-900">{t("swissTitle")}</h4>
                <p className="mt-1 text-sm leading-relaxed text-ink-700">{t("swissInstructions")}</p>
              </section>
            )}
            {bank.bic && (
              <section aria-labelledby="international-transfer-title" className="rounded-xl border border-sand-200 bg-sand-50 p-4">
                <h4 id="international-transfer-title" className="font-semibold text-forest-900">{t("internationalTitle")}</h4>
                <p className="mt-1 text-sm leading-relaxed text-ink-700">{t("internationalInstructions")}</p>
                <dl className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
                  <dt className="text-ink-700">BIC / SWIFT</dt>
                  <dd className="font-mono font-semibold wrap-anywhere text-forest-900">{bank.bic}</dd>
                </dl>
              </section>
            )}
          </div>
        )}

        {bank.note[locale] && (
          <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-ink-700">{bank.note[locale]}</p>
        )}
        {pledgeForm && (
          <details className="mt-5 border-t border-sand-200 pt-2">
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-forest-700">{t("pledgeTitle")}</summary>
            {pledgeForm}
          </details>
        )}
      </section>
    </div>
  );
}

function BankField({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="min-w-0 py-3">
      <dt className="font-semibold text-forest-900">{label}</dt>
      <dd className="mt-1 leading-relaxed wrap-anywhere whitespace-pre-line text-ink-700">{value}</dd>
    </div>
  );
}
