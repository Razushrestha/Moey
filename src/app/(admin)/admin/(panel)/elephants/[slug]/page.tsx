import { notFound } from "next/navigation";
import { dbConnect } from "@/lib/db/mongoose";
import { Elephant } from "@/lib/db/models";
import { ElephantForm } from "@/components/admin/elephant-form";

export default async function EditElephantPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { slug } = await params;
  const { saved } = await searchParams;
  await dbConnect();
  const elephant = await Elephant.findOne({ slug }).lean();
  if (!elephant) notFound();

  return (
    <main>
      <h1 className="font-serif text-4xl text-ink-900">{elephant.name}</h1>
      <ElephantForm
        lockSlug
        saved={saved === "1"}
        slug={elephant.slug}
        name={elephant.name}
        storyFr={elephant.story?.fr ?? ""}
        storyEn={elephant.story?.en ?? ""}
        needsFr={elephant.needs?.fr ?? ""}
        needsEn={elephant.needs?.en ?? ""}
        videoUrl={elephant.videoUrl ?? ""}
        order={elephant.order ?? 0}
        published={Boolean(elephant.published)}
      />
    </main>
  );
}
