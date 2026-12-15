import { ElephantForm } from "@/components/admin/elephant-form";
import { adminCopy } from "@/lib/admin/copy";

export default function NewElephantPage() {
  return (
    <main>
      <h1 className="font-serif text-4xl text-ink-900">{adminCopy.common.new}</h1>
      <ElephantForm />
    </main>
  );
}
