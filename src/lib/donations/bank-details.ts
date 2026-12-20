import type { BankDetailsView } from "@/lib/data/types";

const publishedBankDetails: BankDetailsView = {
  accountHolder: "Association Moey",
  beneficiaryAddress: "Rue de la Sagne 21\n1347 Le Sentier\nSwitzerland",
  bankName: "PostFinance SA",
  bankAddress: "Mingerstrasse 20\n3030 Bern\nSwitzerland",
  accountNumber: "14-90985-7",
  iban: "CH30 0900 0000 1409 0985 7",
  bic: "POFICHBEXXX",
  note: { fr: "", en: "" },
};

function compactIban(iban: string) {
  return iban.replace(/\s+/g, "").toUpperCase();
}

/** Supplement CMS settings only when they point to the same published account. */
export function resolveBankDetails(configured?: BankDetailsView): BankDetailsView {
  if (!configured?.iban.trim()) return publishedBankDetails;
  if (compactIban(configured.iban) !== compactIban(publishedBankDetails.iban)) return configured;

  return {
    ...publishedBankDetails,
    accountHolder: configured.accountHolder.trim() || publishedBankDetails.accountHolder,
    bankName: configured.bankName.trim() || publishedBankDetails.bankName,
    bic: configured.bic.trim() || publishedBankDetails.bic,
    note: configured.note,
  };
}
