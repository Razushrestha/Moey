import { notFound } from "next/navigation";
import { dbConnect } from "@/lib/db/mongoose";
import { Post } from "@/lib/db/models";
import { PostForm } from "@/components/admin/post-form";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { slug } = await params;
  const { saved } = await searchParams;
  await dbConnect();
  const post = await Post.findOne({ slug }).lean();
  if (!post) notFound();

  return (
    <main>
      <h1 className="font-serif text-4xl text-ink-900">{post.title?.fr || post.slug}</h1>
      <PostForm
        lockSlug
        saved={saved === "1"}
        slug={post.slug}
        titleFr={post.title?.fr ?? ""}
        titleEn={post.title?.en ?? ""}
        excerptFr={post.excerpt?.fr ?? ""}
        excerptEn={post.excerpt?.en ?? ""}
        bodyFr={post.body?.fr ?? ""}
        bodyEn={post.body?.en ?? ""}
        published={Boolean(post.publishedAt)}
      />
    </main>
  );
}
