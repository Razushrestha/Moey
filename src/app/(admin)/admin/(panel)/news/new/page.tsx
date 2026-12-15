import { PostForm } from "@/components/admin/post-form";
import { adminCopy } from "@/lib/admin/copy";

export default function NewPostPage() {
  return (
    <main>
      <h1 className="font-serif text-4xl text-ink-900">{adminCopy.common.new}</h1>
      <PostForm />
    </main>
  );
}
