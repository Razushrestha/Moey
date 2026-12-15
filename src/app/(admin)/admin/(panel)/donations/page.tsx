import { dbConnect } from "@/lib/db/mongoose";
import { Donation, Donor } from "@/lib/db/models";
import { confirmBankDonation } from "@/lib/actions/admin-content";
import { formatMoney, isCurrency } from "@/lib/money";
import { adminCopy } from "@/lib/admin/copy";

export default async function AdminDonationsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  await dbConnect();
  const donations = await Donation.find().sort({ createdAt: -1 }).limit(50).lean();
  const donors = await Donor.find({
    _id: { $in: donations.map((donation) => donation.donorId) },
  }).lean();
  const donorName = new Map(donors.map((donor) => [String(donor._id), donor.email]));
  const t = adminCopy.common;

  return (
    <main>
      <h1 className="font-serif text-4xl text-ink-900">{adminCopy.nav.donations}</h1>
      {saved === "1" && <p role="status" className="mt-4">{t.confirmed}</p>}
      {error === "invalid" && <p role="alert" className="mt-4 text-donate-700">{t.invalid}</p>}
      {donations.length === 0 ? (
        <p className="mt-8 text-ink-700">{t.empty}</p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {donations.map((donation) => {
            const currency = isCurrency(donation.currency) ? donation.currency : "CHF";
            return (
              <li
                key={String(donation._id)}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-900/10 bg-white px-4 py-3"
              >
                <div>
                  <p className="font-medium">
                    {formatMoney(donation.amountMinor, currency, "fr")} · {donation.provider} · {donation.status}
                  </p>
                  <p className="text-sm text-ink-500">
                    {donorName.get(String(donation.donorId)) ?? "—"} · {donation.providerRef}
                  </p>
                </div>
                {donation.provider === "bank" && donation.status === "pending" && (
                  <form action={confirmBankDonation}>
                    <input type="hidden" name="id" value={String(donation._id)} />
                    <button type="submit" className="text-sm font-semibold text-forest-800 hover:underline">
                      {t.confirm}
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
