import { dbConnect } from "@/lib/db/mongoose";
import { Settings, SETTINGS_KEY } from "@/lib/db/models";
import { saveSettings } from "@/lib/actions/admin-content";
import { adminCopy } from "@/lib/admin/copy";
import { Field, SaveBar } from "@/components/admin/fields";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  await dbConnect();
  const doc = await Settings.findOne({ key: SETTINGS_KEY }).lean();
  const t = adminCopy.common;

  return (
    <main>
      <h1 className="font-serif text-4xl text-ink-900">{adminCopy.nav.settings}</h1>
      {error === "invalid" && <p role="alert" className="mt-4 text-donate-700">{t.invalid}</p>}
      <form action={saveSettings} className="mt-8 flex max-w-2xl flex-col gap-4">
        <Field label="E-mail" name="email" defaultValue={doc?.contact?.email ?? ""} />
        <Field label="WhatsApp" name="whatsapp" defaultValue={doc?.contact?.whatsapp ?? ""} />
        <Field label="Adresse (français)" name="addressFr" defaultValue={doc?.contact?.address?.fr ?? ""} type="textarea" />
        <Field label="Adresse (anglais)" name="addressEn" defaultValue={doc?.contact?.address?.en ?? ""} type="textarea" />
        <Field label="Titulaire du compte" name="accountHolder" defaultValue={doc?.bankDetails?.accountHolder ?? ""} />
        <Field label="IBAN" name="iban" defaultValue={doc?.bankDetails?.iban ?? ""} />
        <Field label="BIC" name="bic" defaultValue={doc?.bankDetails?.bic ?? ""} />
        <Field label="Banque" name="bankName" defaultValue={doc?.bankDetails?.bankName ?? ""} />
        <Field label="Note de virement (français)" name="noteFr" defaultValue={doc?.bankDetails?.note?.fr ?? ""} type="textarea" />
        <Field label="Note de virement (anglais)" name="noteEn" defaultValue={doc?.bankDetails?.note?.en ?? ""} type="textarea" />
        <SaveBar saved={saved === "1"} />
      </form>
    </main>
  );
}
