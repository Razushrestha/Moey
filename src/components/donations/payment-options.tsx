import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { CopyIbanButton } from "@/components/forms/copy-iban-button";
import type { BankDetailsView } from "@/lib/data/types";

const paypalUrl = "https://www.paypal.com/qrcodes/managed/73b767a6-acfd-463d-9ef3-2c22bded8a71?utm_source=hawk_quick_link";

export function PaymentOptions({ bank, pledgeForm }: {
  bank: BankDetailsView;
  pledgeForm?: ReactNode;
}) {
  const t = useTranslations("DonatePage.otherWays");
  const locale = useLocale() as "en" | "fr";
  const swissAccount = /^CH/i.test(bank.iban.trim());

  return (
    <div className="grid gap-4 sm:gap-5">
      <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 sm:gap-5">
        <QrCard
          id="paypal-qr-title"
          title="PayPal"
          description={t("paypalScan")}
          image="/donate-paypal.png"
          size={225}
          alt={t("paypalAlt")}
          badge={t("paypalBadge")}
        >
          <a href={paypalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-forest-700 px-5 text-sm font-semibold text-forest-700 transition-colors hover:bg-forest-50">
            {t("paypalLink")} <span aria-hidden="true">↗</span>
          </a>
        </QrCard>
        <QrCard
          id="twint-qr-title"
          title="TWINT"
          description={t("twintScan")}
          image="/donate-twint.png"
          size={345}
          alt={t("twintAlt")}
          badge={t("twintBadge")}
        >
          <p className="flex min-h-11 items-center justify-center text-sm text-ink-700">{t("twintNote")}</p>
        </QrCard>
      </div>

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

function QrCard({ id, title, badge, description, image, size, alt, children }: {
  id: string;
  title: string;
  badge: string;
  description: string;
  image: string;
  size: number;
  alt: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col items-center rounded-2xl border border-sand-200 bg-white p-5 text-center sm:p-7">
      <p className="rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold tracking-wide text-forest-700">{badge}</p>
      <h3 id={id} className="mt-3 font-serif text-2xl text-forest-900 sm:text-3xl">{title}</h3>
      <p className="mt-2 max-w-xs text-sm text-pretty leading-relaxed text-ink-700">{description}</p>
      <div className="mt-4 grid w-full flex-1 place-items-center pb-4">
        <Image src={image} alt={alt} width={size} height={size} unoptimized className="h-auto w-48 max-w-full rounded-xl border border-sand-200" />
      </div>
      {children}
    </section>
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
