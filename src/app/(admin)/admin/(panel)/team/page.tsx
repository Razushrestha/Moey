import { dbConnect } from "@/lib/db/mongoose";
import { Admin } from "@/lib/db/models";
import { addEditor } from "@/lib/actions/admin-content";
import { requireOwner } from "@/lib/admin/session";
import { adminCopy } from "@/lib/admin/copy";
import { Field, SaveBar } from "@/components/admin/fields";

export default async function AdminTeamPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireOwner();
  const { saved, error } = await searchParams;
  await dbConnect();
  const admins = await Admin.find().sort({ email: 1 }).lean();

  return (
    <main>
      <h1 className="font-serif text-4xl text-ink-900">{adminCopy.nav.team}</h1>
      {error === "invalid" && (
        <p role="alert" className="mt-4 text-donate-700">{adminCopy.common.invalid}</p>
      )}
      <ul className="mt-8 divide-y divide-ink-900/10 border-y border-ink-900/10">
        {admins.map((admin) => (
          <li key={String(admin._id)} className="flex justify-between py-3">
            <span>{admin.email}</span>
            <span className="text-sm text-ink-500">{admin.role}</span>
          </li>
        ))}
      </ul>
      <form action={addEditor} className="mt-8 flex max-w-md flex-col gap-4">
        <Field label={adminCopy.login.email} name="email" />
        <SaveBar saved={saved === "1"} />
      </form>
    </main>
  );
}
